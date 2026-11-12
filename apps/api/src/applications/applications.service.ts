import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ApplicationStatus, JobStatus } from '@prisma/client';
import type { ApplicationRecord } from '@pejuang-loker/shared';
import { PrismaService } from '../common/prisma/prisma.service.js';
import { toJobSummary } from '../common/mappers/job.mapper.js';
import type {
  AddApplicationEventDto,
  CreateApplicationDto,
  UpdateApplicationDto,
} from './dto/application.dto.js';

const applicationInclude = {
  job: { include: { company: true, category: true } },
  events: { orderBy: { createdAt: 'desc' } },
} as const;

@Injectable()
export class ApplicationsService {
  constructor(private readonly prisma: PrismaService) {}

  async list(userId: string): Promise<ApplicationRecord[]> {
    const applications = await this.prisma.application.findMany({
      where: { userId },
      include: applicationInclude,
      orderBy: { updatedAt: 'desc' },
    });

    return applications.map((application) => this.map(application));
  }

  async create(
    userId: string,
    dto: CreateApplicationDto,
  ): Promise<ApplicationRecord> {
    const job = await this.prisma.job.findUnique({ where: { id: dto.jobId } });
    if (!job || job.status === JobStatus.DRAFT || job.status === JobStatus.ARCHIVED) {
      throw new NotFoundException('Lowongan tidak ditemukan.');
    }

    const existing = await this.prisma.application.findUnique({
      where: { userId_jobId: { userId, jobId: dto.jobId } },
    });
    if (existing) {
      throw new ConflictException('Lamaran untuk lowongan ini sudah dicatat.');
    }

    const status = dto.status ?? ApplicationStatus.INTERESTED;
    const application = await this.prisma.application.create({
      data: {
        userId,
        jobId: dto.jobId,
        status,
        notes: dto.notes,
        appliedAt:
          dto.appliedAt !== undefined
            ? new Date(dto.appliedAt)
            : status === ApplicationStatus.APPLIED
              ? new Date()
              : null,
        events: { create: { status, note: dto.notes ?? null } },
      },
      include: applicationInclude,
    });

    return this.map(application);
  }

  async update(
    userId: string,
    id: string,
    dto: UpdateApplicationDto,
  ): Promise<ApplicationRecord> {
    const existing = await this.prisma.application.findFirst({
      where: { id, userId },
    });
    if (!existing) {
      throw new NotFoundException('Lamaran tidak ditemukan.');
    }

    const statusChanged = dto.status !== undefined && dto.status !== existing.status;
    const application = await this.prisma.application.update({
      where: { id: existing.id },
      data: {
        status: dto.status,
        notes: dto.notes,
        appliedAt: dto.appliedAt !== undefined ? new Date(dto.appliedAt) : undefined,
        ...(statusChanged
          ? { events: { create: { status: dto.status!, note: dto.notes ?? null } } }
          : {}),
      },
      include: applicationInclude,
    });

    return this.map(application);
  }

  async addEvent(
    userId: string,
    id: string,
    dto: AddApplicationEventDto,
  ): Promise<ApplicationRecord> {
    const existing = await this.prisma.application.findFirst({
      where: { id, userId },
    });
    if (!existing) {
      throw new NotFoundException('Lamaran tidak ditemukan.');
    }

    const application = await this.prisma.application.update({
      where: { id: existing.id },
      data: {
        status: dto.status,
        events: { create: { status: dto.status, note: dto.note ?? null } },
      },
      include: applicationInclude,
    });

    return this.map(application);
  }

  private map(application: {
    id: string;
    status: ApplicationStatus;
    appliedAt: Date | null;
    notes: string | null;
    createdAt: Date;
    updatedAt: Date;
    job: Parameters<typeof toJobSummary>[0];
    events: { id: string; status: ApplicationStatus; note: string | null; createdAt: Date }[];
  }): ApplicationRecord {
    return {
      id: application.id,
      status: application.status,
      appliedAt: application.appliedAt?.toISOString() ?? null,
      notes: application.notes,
      createdAt: application.createdAt.toISOString(),
      updatedAt: application.updatedAt.toISOString(),
      job: toJobSummary(application.job),
      events: application.events.map((event) => ({
        id: event.id,
        status: event.status,
        note: event.note,
        createdAt: event.createdAt.toISOString(),
      })),
    };
  }
}
