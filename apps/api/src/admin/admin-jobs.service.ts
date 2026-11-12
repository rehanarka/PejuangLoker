import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { JobStatus, SourceMethod, type Prisma } from '@prisma/client';
import type { JobDetail, JobSummary, Paginated } from '@pejuang-loker/shared';
import { AuditService } from '../common/audit/audit.service.js';
import type { AuthUser } from '../common/auth/auth.types.js';
import { paginate } from '../common/dto/pagination.dto.js';
import {
  toJobDetail,
  toJobSummary,
} from '../common/mappers/job.mapper.js';
import { PrismaService } from '../common/prisma/prisma.service.js';
import { slugify, uniqueSlug } from '../common/utils/text.js';
import { DuplicatesService } from './duplicates.service.js';
import type { AdminJobsQueryDto } from './dto/admin-jobs-query.dto.js';
import type { CreateCompanyDto } from './dto/create-company.dto.js';
import type { CreateJobDto } from './dto/create-job.dto.js';
import type { UpdateJobDto } from './dto/update-job.dto.js';

const ALLOWED_TRANSITIONS: Record<JobStatus, JobStatus[]> = {
  DRAFT: [JobStatus.PENDING_REVIEW, JobStatus.ACTIVE, JobStatus.ARCHIVED],
  PENDING_REVIEW: [JobStatus.ACTIVE, JobStatus.REJECTED, JobStatus.ARCHIVED],
  ACTIVE: [
    JobStatus.EXPIRED,
    JobStatus.CLOSED,
    JobStatus.ARCHIVED,
    JobStatus.PENDING_REVIEW,
  ],
  EXPIRED: [JobStatus.ACTIVE, JobStatus.CLOSED, JobStatus.ARCHIVED],
  CLOSED: [JobStatus.ACTIVE, JobStatus.ARCHIVED],
  REJECTED: [JobStatus.PENDING_REVIEW, JobStatus.ARCHIVED],
  ARCHIVED: [JobStatus.DRAFT, JobStatus.PENDING_REVIEW, JobStatus.ACTIVE],
};

interface CreateOptions {
  method?: SourceMethod;
  audit?: boolean;
  scanDuplicates?: boolean;
}

@Injectable()
export class AdminJobsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditService: AuditService,
    private readonly duplicatesService: DuplicatesService,
  ) {}

  async list(query: AdminJobsQueryDto): Promise<Paginated<JobSummary>> {
    const where: Prisma.JobWhereInput = {};
    if (query.status) where.status = query.status;
    if (query.category) where.category = { slug: query.category };
    if (query.q) {
      where.OR = [
        { title: { contains: query.q, mode: 'insensitive' } },
        { company: { name: { contains: query.q, mode: 'insensitive' } } },
      ];
    }

    const [jobs, total] = await Promise.all([
      this.prisma.job.findMany({
        where,
        include: { company: true, category: true },
        orderBy: { updatedAt: 'desc' },
        skip: (query.page - 1) * query.perPage,
        take: query.perPage,
      }),
      this.prisma.job.count({ where }),
    ]);

    return paginate(
      jobs.map((job) => toJobSummary(job)),
      total,
      query.page,
      query.perPage,
    );
  }

  async detail(id: string): Promise<JobDetail> {
    const job = await this.prisma.job.findUnique({
      where: { id },
      include: {
        company: { include: { locations: true } },
        category: true,
        skills: true,
        sources: { orderBy: { discoveredAt: 'desc' } },
      },
    });

    if (!job) {
      throw new NotFoundException('Lowongan tidak ditemukan.');
    }

    return toJobDetail(job, [], false, false);
  }

  async create(
    dto: CreateJobDto,
    actor: AuthUser,
    options: CreateOptions = {},
    ip?: string | null,
  ): Promise<JobSummary> {
    const companyId = await this.resolveCompany(dto, actor);
    const categoryId = await this.resolveCategory(dto);
    const status = dto.status ?? JobStatus.PENDING_REVIEW;

    if (dto.salaryMin !== undefined && dto.salaryMax !== undefined) {
      if (dto.salaryMin > dto.salaryMax) {
        throw new BadRequestException('Gaji minimum tidak boleh lebih besar dari maksimum.');
      }
    }

    const slug = await this.makeJobSlug(dto.title, dto.companyName ?? 'perusahaan');
    const publishedAt =
      dto.publishedAt !== undefined
        ? new Date(dto.publishedAt)
        : status === JobStatus.ACTIVE
          ? new Date()
          : null;

    const job = await this.prisma.job.create({
      data: {
        slug,
        title: dto.title,
        description: dto.description,
        requirements: dto.requirements ?? [],
        benefits: dto.benefits ?? [],
        companyId,
        categoryId,
        locationCity: dto.city,
        locationProvince: dto.province ?? null,
        workMode: dto.workMode,
        employmentType: dto.employmentType,
        experienceLevel: dto.experienceLevel,
        salaryMin: dto.salaryMin,
        salaryMax: dto.salaryMax,
        isSalaryVisible: dto.isSalaryVisible ?? true,
        publishedAt,
        deadline: dto.deadline ? new Date(dto.deadline) : null,
        lastCheckedAt: dto.lastCheckedAt
          ? new Date(dto.lastCheckedAt)
          : dto.sourceUrl
            ? new Date()
            : null,
        featured: dto.featured ?? false,
        status,
        createdById: actor.userId,
        skills: dto.skills?.length
          ? {
              connectOrCreate: dto.skills.map((name) => ({
                where: { slug: slugify(name) },
                create: { name, slug: slugify(name) },
              })),
            }
          : undefined,
        sources: dto.sourceUrl
          ? {
              create: {
                sourceName: dto.sourceName ?? 'Input admin',
                sourceUrl: dto.sourceUrl,
                externalId: dto.externalId,
                method: options.method ?? SourceMethod.MANUAL,
                lastCheckedAt: new Date(),
              },
            }
          : undefined,
      },
      include: { company: true, category: true },
    });

    if (options.scanDuplicates !== false && status !== JobStatus.DRAFT) {
      await this.duplicatesService.scan(job.id);
    }

    if (options.audit !== false) {
      await this.auditService.log({
        actor,
        action: 'job.create',
        entityType: 'Job',
        entityId: job.id,
        metadata: { title: job.title, status: job.status },
        ip,
      });
    }

    return toJobSummary(job);
  }

  async update(
    id: string,
    dto: UpdateJobDto,
    actor: AuthUser,
    ip?: string | null,
  ): Promise<JobSummary> {
    const existing = await this.prisma.job.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Lowongan tidak ditemukan.');
    }

    if (dto.status && dto.status !== existing.status) {
      this.assertTransition(existing.status, dto.status);
    }

    if (dto.salaryMin !== undefined && dto.salaryMax !== undefined) {
      if (dto.salaryMin > dto.salaryMax) {
        throw new BadRequestException('Gaji minimum tidak boleh lebih besar dari maksimum.');
      }
    }

    const companyId =
      dto.companyId || dto.companyName
        ? await this.resolveCompany(dto, actor)
        : undefined;
    const categoryId =
      dto.categoryId || dto.categoryName
        ? await this.resolveCategory(dto)
        : undefined;

    const status = dto.status ?? existing.status;
    const publishedAt =
      dto.publishedAt !== undefined
        ? new Date(dto.publishedAt)
        : status === JobStatus.ACTIVE && !existing.publishedAt
          ? new Date()
          : undefined;

    const job = await this.prisma.job.update({
      where: { id },
      data: {
        title: dto.title,
        description: dto.description,
        requirements: dto.requirements,
        benefits: dto.benefits,
        companyId,
        categoryId,
        locationCity: dto.city,
        locationProvince: dto.province,
        workMode: dto.workMode,
        employmentType: dto.employmentType,
        experienceLevel: dto.experienceLevel,
        salaryMin: dto.salaryMin,
        salaryMax: dto.salaryMax,
        isSalaryVisible: dto.isSalaryVisible,
        publishedAt,
        deadline: dto.deadline !== undefined ? new Date(dto.deadline) : undefined,
        lastCheckedAt:
          dto.lastCheckedAt !== undefined ? new Date(dto.lastCheckedAt) : undefined,
        featured: dto.featured,
        status: dto.status,
        skills: dto.skills
          ? {
              set: [],
              connectOrCreate: dto.skills.map((name) => ({
                where: { slug: slugify(name) },
                create: { name, slug: slugify(name) },
              })),
            }
          : undefined,
      },
      include: { company: true, category: true },
    });

    if (dto.sourceUrl) {
      const source = await this.prisma.jobSource.findFirst({ where: { jobId: id } });
      if (source) {
        await this.prisma.jobSource.update({
          where: { id: source.id },
          data: {
            sourceName: dto.sourceName ?? source.sourceName,
            sourceUrl: dto.sourceUrl,
            externalId: dto.externalId,
            lastCheckedAt: new Date(),
          },
        });
      } else {
        await this.prisma.jobSource.create({
          data: {
            jobId: id,
            sourceName: dto.sourceName ?? 'Input admin',
            sourceUrl: dto.sourceUrl,
            externalId: dto.externalId,
            method: SourceMethod.MANUAL,
            lastCheckedAt: new Date(),
          },
        });
      }
    }

    if (dto.status && dto.status !== existing.status) {
      await this.duplicatesService.scan(job.id);
    }

    await this.auditService.log({
      actor,
      action: 'job.update',
      entityType: 'Job',
      entityId: job.id,
      metadata: { title: job.title, status: job.status },
      ip,
    });

    return toJobSummary(job);
  }

  async setStatus(
    id: string,
    status: JobStatus,
    actor: AuthUser,
    ip?: string | null,
  ): Promise<JobSummary> {
    const existing = await this.prisma.job.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Lowongan tidak ditemukan.');
    }

    if (status !== existing.status) {
      this.assertTransition(existing.status, status);
    }

    const job = await this.prisma.job.update({
      where: { id },
      data: {
        status,
        publishedAt:
          status === JobStatus.ACTIVE && !existing.publishedAt ? new Date() : undefined,
      },
      include: { company: true, category: true },
    });

    await this.auditService.log({
      actor,
      action: 'job.status',
      entityType: 'Job',
      entityId: job.id,
      metadata: { from: existing.status, to: status },
      ip,
    });

    return toJobSummary(job);
  }

  async markChecked(
    id: string,
    actor: AuthUser,
    ip?: string | null,
  ): Promise<JobSummary> {
    const now = new Date();
    const existing = await this.prisma.job.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Lowongan tidak ditemukan.');
    }

    const [job] = await this.prisma.$transaction([
      this.prisma.job.update({
        where: { id },
        data: { lastCheckedAt: now },
        include: { company: true, category: true },
      }),
      this.prisma.jobSource.updateMany({
        where: { jobId: id },
        data: { lastCheckedAt: now },
      }),
    ]);

    await this.auditService.log({
      actor,
      action: 'job.check',
      entityType: 'Job',
      entityId: id,
      metadata: { checkedAt: now.toISOString() },
      ip,
    });

    return toJobSummary(job);
  }

  async listCompanies() {
    const companies = await this.prisma.company.findMany({
      include: {
        locations: { orderBy: { isPrimary: 'desc' } },
        _count: { select: { jobs: true } },
      },
      orderBy: { name: 'asc' },
    });

    return companies.map((company) => ({
      id: company.id,
      name: company.name,
      slug: company.slug,
      website: company.website,
      locations: company.locations.map((location) => ({
        city: location.city,
        province: location.province,
        isPrimary: location.isPrimary,
      })),
      jobCount: company._count.jobs,
    }));
  }

  async createCompany(dto: CreateCompanyDto, actor: AuthUser, ip?: string | null) {
    const base = slugify(dto.name) || 'perusahaan';
    const existing = await this.prisma.company.findUnique({ where: { slug: base } });
    const slug = existing ? uniqueSlug(base) : base;

    const company = await this.prisma.company.create({
      data: {
        name: dto.name,
        slug,
        description: dto.description,
        website: dto.website,
        industry: dto.industry,
        size: dto.size,
        locations: dto.city
          ? {
              create: {
                city: dto.city,
                province: dto.province ?? '',
                isPrimary: true,
              },
            }
          : undefined,
      },
      include: { locations: true },
    });

    await this.auditService.log({
      actor,
      action: 'company.create',
      entityType: 'Company',
      entityId: company.id,
      metadata: { name: company.name },
      ip,
    });

    return company;
  }

  private assertTransition(from: JobStatus, to: JobStatus): void {
    if (from === to) return;
    if (!ALLOWED_TRANSITIONS[from].includes(to)) {
      throw new BadRequestException(
        `Status tidak bisa diubah dari ${from} ke ${to}.`,
      );
    }
  }

  private async resolveCompany(
    dto: {
      companyId?: string;
      companyName?: string;
      companyWebsite?: string;
      city?: string;
      province?: string;
    },
    _actor: AuthUser,
  ): Promise<string> {
    if (dto.companyId) {
      const company = await this.prisma.company.findUnique({
        where: { id: dto.companyId },
      });
      if (!company) throw new NotFoundException('Perusahaan tidak ditemukan.');
      await this.ensureCompanyLocation(company.id, dto.city, dto.province);
      return company.id;
    }

    if (!dto.companyName) {
      throw new BadRequestException('companyId atau companyName wajib diisi.');
    }

    const base = slugify(dto.companyName) || 'perusahaan';
    let company = await this.prisma.company.findUnique({ where: { slug: base } });

    if (!company) {
      company = await this.prisma.company.create({
        data: {
          name: dto.companyName,
          slug: base,
          website: dto.companyWebsite,
          locations: dto.city
            ? {
                create: {
                  city: dto.city,
                  province: dto.province ?? '',
                  isPrimary: true,
                },
              }
            : undefined,
        },
      });
      return company.id;
    }

    await this.ensureCompanyLocation(company.id, dto.city, dto.province);

    return company.id;
  }

  private async ensureCompanyLocation(
    companyId: string,
    city: string | undefined,
    province: string | undefined,
  ): Promise<void> {
    if (!city) return;

    const location = await this.prisma.companyLocation.findFirst({
      where: { companyId, city },
    });
    if (!location) {
      await this.prisma.companyLocation.create({
        data: { companyId, city, province: province ?? '' },
      });
    }
  }

  private async resolveCategory(
    dto: Pick<CreateJobDto, 'categoryId' | 'categoryName'>,
  ): Promise<string | null> {
    if (dto.categoryId) {
      const category = await this.prisma.jobCategory.findUnique({
        where: { id: dto.categoryId },
      });
      if (!category) throw new NotFoundException('Kategori tidak ditemukan.');
      return category.id;
    }

    if (!dto.categoryName) return null;

    const base = slugify(dto.categoryName) || 'kategori';
    const existing = await this.prisma.jobCategory.findUnique({
      where: { slug: base },
    });
    if (existing) return existing.id;

    const category = await this.prisma.jobCategory.create({
      data: { name: dto.categoryName, slug: base },
    });
    return category.id;
  }

  private async makeJobSlug(title: string, companyName: string): Promise<string> {
    const base = slugify(`${title}-${companyName}`) || 'lowongan';
    const existing = await this.prisma.job.findUnique({ where: { slug: base } });
    return existing ? uniqueSlug(base) : base;
  }
}
