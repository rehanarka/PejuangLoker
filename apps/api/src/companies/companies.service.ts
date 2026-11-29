import { Injectable, NotFoundException } from '@nestjs/common';
import { JobStatus, Prisma } from '@prisma/client';
import type {
  CompanyDetail,
  CompanyDirectoryItem,
  Paginated,
} from '@pejuang-loker/shared';
import { paginate, PaginationQueryDto } from '../common/dto/pagination.dto.js';
import { PrismaService } from '../common/prisma/prisma.service.js';
import { toCompanySummary, toJobSummary } from '../common/mappers/job.mapper.js';

@Injectable()
export class CompaniesService {
  constructor(private readonly prisma: PrismaService) {}

  async list(
    dto: PaginationQueryDto,
    q?: string,
  ): Promise<Paginated<CompanyDirectoryItem>> {
    const where: Prisma.CompanyWhereInput = {
      jobs: { some: { status: JobStatus.ACTIVE, duplicateOfJobId: null } },
      ...(q
        ? {
            OR: [
              { name: { contains: q, mode: 'insensitive' } },
              { industry: { contains: q, mode: 'insensitive' } },
              { description: { contains: q, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    const [companies, total] = await Promise.all([
      this.prisma.company.findMany({
        where,
        include: {
          locations: { orderBy: { isPrimary: 'desc' } },
          _count: {
            select: {
              jobs: {
                where: { status: JobStatus.ACTIVE, duplicateOfJobId: null },
              },
            },
          },
        },
        orderBy: { name: 'asc' },
        skip: (dto.page - 1) * dto.perPage,
        take: dto.perPage,
      }),
      this.prisma.company.count({ where }),
    ]);

    return paginate(
      companies.map((company) => ({
        ...toCompanySummary(company),
        locationCity: company.locations[0]?.city ?? null,
        jobCount: company._count.jobs,
      })),
      total,
      dto.page,
      dto.perPage,
    );
  }

  async detail(slug: string): Promise<CompanyDetail> {
    const company = await this.prisma.company.findUnique({
      where: { slug },
      include: {
        locations: { orderBy: { isPrimary: 'desc' } },
        jobs: {
          where: { status: JobStatus.ACTIVE, duplicateOfJobId: null },
          include: { company: true, category: true },
          orderBy: { publishedAt: { sort: 'desc', nulls: 'last' } },
          take: 24,
        },
        _count: {
          select: {
            jobs: { where: { status: JobStatus.ACTIVE, duplicateOfJobId: null } },
          },
        },
      },
    });

    if (!company) {
      throw new NotFoundException('Perusahaan tidak ditemukan.');
    }

    return {
      ...toCompanySummary(company),
      description: company.description,
      website: company.website,
      size: company.size,
      locations: company.locations.map((location) => ({
        id: location.id,
        city: location.city,
        province: location.province,
        address: location.address,
        isPrimary: location.isPrimary,
      })),
      jobCount: company._count.jobs,
      jobs: company.jobs.map((job) => toJobSummary(job)),
    };
  }
}
