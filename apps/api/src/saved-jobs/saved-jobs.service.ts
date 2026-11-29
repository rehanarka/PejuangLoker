import { Injectable, NotFoundException } from '@nestjs/common';
import { JobStatus } from '@prisma/client';
import type { SavedJobRecord } from '@pejuang-loker/shared';
import { PrismaService } from '../common/prisma/prisma.service.js';
import { toJobSummary } from '../common/mappers/job.mapper.js';

@Injectable()
export class SavedJobsService {
  constructor(private readonly prisma: PrismaService) {}

  async list(userId: string): Promise<SavedJobRecord[]> {
    const saved = await this.prisma.savedJob.findMany({
      where: { userId, job: { duplicateOfJobId: null } },
      include: {
        job: { include: { company: true, category: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    return saved.map((item) => ({
      id: item.id,
      createdAt: item.createdAt.toISOString(),
      job: toJobSummary(item.job, new Set([item.jobId])),
    }));
  }

  async save(userId: string, jobId: string): Promise<SavedJobRecord> {
    const job = await this.prisma.job.findUnique({
      where: { id: jobId },
      include: { company: true, category: true },
    });

    if (
      !job ||
      job.status !== JobStatus.ACTIVE ||
      job.duplicateOfJobId !== null
    ) {
      throw new NotFoundException('Lowongan tidak ditemukan atau sudah tidak aktif.');
    }

    const saved = await this.prisma.savedJob.upsert({
      where: { userId_jobId: { userId, jobId } },
      create: { userId, jobId },
      update: {},
    });

    return {
      id: saved.id,
      createdAt: saved.createdAt.toISOString(),
      job: toJobSummary(job, new Set([jobId])),
    };
  }

  async remove(userId: string, jobId: string): Promise<{ success: true }> {
    await this.prisma.savedJob.deleteMany({ where: { userId, jobId } });
    return { success: true };
  }
}
