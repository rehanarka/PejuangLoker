import { Injectable, NotFoundException } from '@nestjs/common';
import { JobStatus, Prisma } from '@prisma/client';
import type { JobDetail, JobSummary, Paginated } from '@pejuang-loker/shared';
import { paginate } from '../common/dto/pagination.dto.js';
import { PrismaService } from '../common/prisma/prisma.service.js';
import { toJobDetail, toJobSummary } from '../common/mappers/job.mapper.js';
import type { SearchJobsDto } from './dto/search-jobs.dto.js';

@Injectable()
export class JobsService {
  constructor(private readonly prisma: PrismaService) {}

  async search(dto: SearchJobsDto, userId?: string): Promise<Paginated<JobSummary>> {
    const conditions: Prisma.JobWhereInput[] = [];

    const profile =
      dto.preferences && userId
        ? await this.prisma.userProfile.findUnique({ where: { userId } })
        : null;

    if (profile) {
      const preferenceConditions: Prisma.JobWhereInput[] = [
        ...profile.preferredLocations.map((location) => ({
          OR: [
            { locationCity: { contains: location, mode: 'insensitive' as const } },
            {
              locationProvince: {
                contains: location,
                mode: 'insensitive' as const,
              },
            },
          ],
        })),
        ...[...profile.skills, ...profile.preferredCategories].map((term) => ({
          OR: [
            { title: { contains: term, mode: 'insensitive' as const } },
            { description: { contains: term, mode: 'insensitive' as const } },
            {
              category: {
                name: { contains: term, mode: 'insensitive' as const },
              },
            },
            {
              skills: {
                some: { name: { contains: term, mode: 'insensitive' as const } },
              },
            },
          ],
        })),
      ];

      if (preferenceConditions.length > 0) {
        conditions.push({ OR: preferenceConditions });
      }
    }

    if (dto.q) {
      conditions.push({
        OR: [
          { title: { contains: dto.q, mode: 'insensitive' } },
          { description: { contains: dto.q, mode: 'insensitive' } },
          { company: { name: { contains: dto.q, mode: 'insensitive' } } },
          { skills: { some: { name: { contains: dto.q, mode: 'insensitive' } } } },
        ],
      });
    }

    if (dto.location) {
      conditions.push({
        OR: [
          { locationCity: { contains: dto.location, mode: 'insensitive' } },
          { locationProvince: { contains: dto.location, mode: 'insensitive' } },
        ],
      });
    }

    if (dto.category) {
      conditions.push({ category: { slug: dto.category } });
    }

    if (dto.workMode) {
      conditions.push({ workMode: dto.workMode });
    }

    if (dto.employmentType) {
      conditions.push({ employmentType: dto.employmentType });
    }

    if (dto.experienceLevel) {
      conditions.push({ experienceLevel: dto.experienceLevel });
    }

    if (dto.salaryMin !== undefined) {
      conditions.push({
        OR: [
          { salaryMax: { gte: dto.salaryMin } },
          { salaryMax: null, salaryMin: { gte: dto.salaryMin } },
        ],
      });
    }

    if (dto.postedWithin) {
      conditions.push({
        publishedAt: {
          gte: new Date(Date.now() - dto.postedWithin * 24 * 60 * 60 * 1000),
        },
      });
    }

    const where: Prisma.JobWhereInput = {
      status: JobStatus.ACTIVE,
      duplicateOfJobId: null,
      ...(conditions.length > 0 ? { AND: conditions } : {}),
    };

    const orderBy: Prisma.JobOrderByWithRelationInput[] =
      dto.sort === 'deadline'
        ? [{ deadline: { sort: 'asc', nulls: 'last' } }]
        : [
            { featured: 'desc' },
            { publishedAt: { sort: 'desc', nulls: 'last' } },
          ];

    const [jobs, total] = await Promise.all([
      this.prisma.job.findMany({
        where,
        orderBy,
        skip: (dto.page - 1) * dto.perPage,
        take: dto.perPage,
        include: { company: true, category: true },
      }),
      this.prisma.job.count({ where }),
    ]);

    const savedIds = await this.getSavedIds(
      userId,
      jobs.map((job) => job.id),
    );

    return paginate(
      jobs.map((job) => toJobSummary(job, savedIds)),
      total,
      dto.page,
      dto.perPage,
    );
  }

  async findBySlug(slug: string, userId?: string): Promise<JobDetail> {
    const job = await this.prisma.job.findUnique({
      where: { slug },
      include: {
        company: { include: { locations: true } },
        category: true,
        skills: true,
        sources: { orderBy: { discoveredAt: 'desc' } },
      },
    });

    if (
      !job ||
      job.status === JobStatus.DRAFT ||
      job.status === JobStatus.PENDING_REVIEW ||
      job.status === JobStatus.REJECTED ||
      job.status === JobStatus.ARCHIVED ||
      job.duplicateOfJobId !== null
    ) {
      throw new NotFoundException('Lowongan tidak ditemukan atau sudah tidak aktif.');
    }

    const similarConditions: Prisma.JobWhereInput[] = [
      { locationCity: job.locationCity },
    ];
    if (job.categoryId) {
      similarConditions.push({ categoryId: job.categoryId });
    }

    const similarJobs = await this.prisma.job.findMany({
      where: {
        id: { not: job.id },
        status: JobStatus.ACTIVE,
        duplicateOfJobId: null,
        OR: similarConditions,
      },
      include: { company: true, category: true },
      orderBy: { publishedAt: { sort: 'desc', nulls: 'last' } },
      take: 4,
    });

    const relatedJobIds = [job.id, ...similarJobs.map((item) => item.id)];
    const [saved, application] = userId
      ? await Promise.all([
          this.prisma.savedJob.findMany({
            where: { userId, jobId: { in: relatedJobIds } },
            select: { jobId: true },
          }),
          this.prisma.application.findUnique({
            where: { userId_jobId: { userId, jobId: job.id } },
            select: { id: true },
          }),
        ])
      : [[], null];

    const savedIds = new Set(saved.map((item) => item.jobId));

    return toJobDetail(
      job,
      similarJobs,
      savedIds.has(job.id),
      Boolean(application),
      savedIds,
    );
  }

  private async getSavedIds(
    userId: string | undefined,
    jobIds: string[],
  ): Promise<Set<string> | undefined> {
    if (!userId || jobIds.length === 0) return undefined;

    const saved = await this.prisma.savedJob.findMany({
      where: { userId, jobId: { in: jobIds } },
      select: { jobId: true },
    });

    return new Set(saved.map((item) => item.jobId));
  }
}
