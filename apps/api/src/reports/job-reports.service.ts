import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { JobReportStatus, Prisma } from '@prisma/client';
import type { JobReportRecord, Paginated } from '@pejuang-loker/shared';
import { AuditService } from '../common/audit/audit.service.js';
import type { AuthUser } from '../common/auth/auth.types.js';
import { paginate } from '../common/dto/pagination.dto.js';
import { PrismaService } from '../common/prisma/prisma.service.js';
import type { CreateJobReportDto } from './dto/create-job-report.dto.js';
import type {
  JobReportsQueryDto,
  UpdateJobReportDto,
} from './dto/update-job-report.dto.js';

type ReportWithRelations = Prisma.JobReportGetPayload<{
  include: {
    job: { include: { company: true } };
    reporter: { select: { email: true } };
    reviewedBy: { select: { email: true } };
  };
}>;

@Injectable()
export class JobReportsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditService: AuditService,
  ) {}

  async create(
    jobId: string,
    dto: CreateJobReportDto,
    actor: AuthUser,
    ip?: string | null,
  ): Promise<JobReportRecord> {
    const job = await this.prisma.job.findUnique({
      where: { id: jobId },
      select: { id: true, title: true },
    });
    if (!job) throw new NotFoundException('Lowongan tidak ditemukan.');

    const existing = await this.prisma.jobReport.findFirst({
      where: { jobId, reporterId: actor.userId, status: 'PENDING' },
    });
    if (existing) {
      throw new ConflictException('Kamu sudah melaporkan lowongan ini.');
    }

    const report = await this.prisma.jobReport.create({
      data: {
        jobId,
        reporterId: actor.userId,
        reason: dto.reason,
        note: dto.note?.trim() || null,
      },
      include: {
        job: { include: { company: true } },
        reporter: { select: { email: true } },
        reviewedBy: { select: { email: true } },
      },
    });

    await this.auditService.log({
      actor,
      action: 'job-report.create',
      entityType: 'JobReport',
      entityId: report.id,
      metadata: { jobId, reason: dto.reason },
      ip,
    });

    return this.map(report);
  }

  async list(query: JobReportsQueryDto): Promise<Paginated<JobReportRecord>> {
    const where: Prisma.JobReportWhereInput = query.status
      ? { status: query.status }
      : {};

    const [reports, total] = await Promise.all([
      this.prisma.jobReport.findMany({
        where,
        include: {
          job: { include: { company: true } },
          reporter: { select: { email: true } },
          reviewedBy: { select: { email: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip: (query.page - 1) * query.perPage,
        take: query.perPage,
      }),
      this.prisma.jobReport.count({ where }),
    ]);

    return paginate(
      reports.map((report) => this.map(report)),
      total,
      query.page,
      query.perPage,
    );
  }

  async update(
    id: string,
    dto: UpdateJobReportDto,
    actor: AuthUser,
    ip?: string | null,
  ): Promise<JobReportRecord> {
    const existing = await this.prisma.jobReport.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Laporan tidak ditemukan.');

    const report = await this.prisma.jobReport.update({
      where: { id },
      data: {
        status: dto.status,
        reviewedById: actor.userId,
        reviewedAt: new Date(),
      },
      include: {
        job: { include: { company: true } },
        reporter: { select: { email: true } },
        reviewedBy: { select: { email: true } },
      },
    });

    await this.auditService.log({
      actor,
      action: 'job-report.update',
      entityType: 'JobReport',
      entityId: id,
      metadata: { from: existing.status, to: dto.status },
      ip,
    });

    return this.map(report);
  }

  private map(report: ReportWithRelations): JobReportRecord {
    return {
      id: report.id,
      jobId: report.jobId,
      reason: report.reason,
      note: report.note,
      status: report.status as JobReportStatus,
      reporterEmail: report.reporter?.email ?? null,
      reviewedByEmail: report.reviewedBy?.email ?? null,
      reviewedAt: report.reviewedAt?.toISOString() ?? null,
      createdAt: report.createdAt.toISOString(),
      job: {
        id: report.job.id,
        slug: report.job.slug,
        title: report.job.title,
        company: { name: report.job.company.name },
      },
    };
  }
}
