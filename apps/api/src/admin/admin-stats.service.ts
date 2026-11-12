import { Injectable } from '@nestjs/common';
import { JobStatus } from '@prisma/client';
import type { AdminStats } from '@pejuang-loker/shared';
import { PrismaService } from '../common/prisma/prisma.service.js';

@Injectable()
export class AdminStatsService {
  constructor(private readonly prisma: PrismaService) {}

  async get(): Promise<AdminStats> {
    const [
      totalJobs,
      activeJobs,
      pendingReview,
      expiredJobs,
      draftJobs,
      companies,
      pendingDuplicates,
      users,
      savedJobs,
      applications,
      importBatches,
    ] = await Promise.all([
      this.prisma.job.count(),
      this.prisma.job.count({ where: { status: JobStatus.ACTIVE } }),
      this.prisma.job.count({ where: { status: JobStatus.PENDING_REVIEW } }),
      this.prisma.job.count({ where: { status: JobStatus.EXPIRED } }),
      this.prisma.job.count({ where: { status: JobStatus.DRAFT } }),
      this.prisma.company.count(),
      this.prisma.duplicateCandidate.count({ where: { status: 'PENDING' } }),
      this.prisma.user.count(),
      this.prisma.savedJob.count(),
      this.prisma.application.count(),
      this.prisma.importBatch.count(),
    ]);

    return {
      totalJobs,
      activeJobs,
      pendingReview,
      expiredJobs,
      draftJobs,
      companies,
      pendingDuplicates,
      users,
      savedJobs,
      applications,
      importBatches,
    };
  }
}
