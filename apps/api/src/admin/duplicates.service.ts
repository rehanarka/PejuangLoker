import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { JobStatus, Prisma, type DuplicateStatus } from '@prisma/client';
import type { DuplicateCandidateRecord, Paginated } from '@pejuang-loker/shared';
import { AuditService } from '../common/audit/audit.service.js';
import type { AuthUser } from '../common/auth/auth.types.js';
import { paginate } from '../common/dto/pagination.dto.js';
import { toJobSummary } from '../common/mappers/job.mapper.js';
import { PrismaService } from '../common/prisma/prisma.service.js';
import { duplicateScore } from '../common/utils/text.js';
import type { DuplicatesQueryDto } from './dto/admin-query.dto.js';
import type { ResolveDuplicateDto } from './dto/resolve-duplicate.dto.js';

const DUPLICATE_THRESHOLD = 0.72;

const candidateInclude = {
  primaryJob: { include: { company: true, category: true } },
  secondaryJob: { include: { company: true, category: true } },
} as const;

@Injectable()
export class DuplicatesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditService: AuditService,
  ) {}

  async scan(jobId: string): Promise<number> {
    const job = await this.prisma.job.findUnique({
      where: { id: jobId },
      include: { company: true },
    });
    if (!job) return 0;

    const candidates = await this.prisma.job.findMany({
      where: {
        id: { not: job.id },
        status: { in: [JobStatus.ACTIVE, JobStatus.PENDING_REVIEW] },
        OR: [{ companyId: job.companyId }, { locationCity: job.locationCity }],
      },
      include: { company: true },
      take: 200,
    });

    let created = 0;
    for (const candidate of candidates) {
      const score = duplicateScore(
        {
          title: job.title,
          companyName: job.company.name,
          city: job.locationCity,
        },
        {
          title: candidate.title,
          companyName: candidate.company.name,
          city: candidate.locationCity,
        },
      );

      if (score < DUPLICATE_THRESHOLD) continue;

      const [primary, secondary] =
        candidate.createdAt <= job.createdAt ? [candidate, job] : [job, candidate];

      const existing = await this.prisma.duplicateCandidate.findFirst({
        where: {
          OR: [
            { primaryJobId: primary.id, secondaryJobId: secondary.id },
            { primaryJobId: secondary.id, secondaryJobId: primary.id },
          ],
        },
      });
      if (existing) continue;

      await this.prisma.duplicateCandidate.create({
        data: {
          primaryJobId: primary.id,
          secondaryJobId: secondary.id,
          score,
        },
      });
      created += 1;
    }

    return created;
  }

  async list(query: DuplicatesQueryDto): Promise<Paginated<DuplicateCandidateRecord>> {
    const where: Prisma.DuplicateCandidateWhereInput = {
      status: query.status ?? 'PENDING',
    };

    const [candidates, total] = await Promise.all([
      this.prisma.duplicateCandidate.findMany({
        where,
        include: candidateInclude,
        orderBy: [{ score: 'desc' }, { createdAt: 'desc' }],
        skip: (query.page - 1) * query.perPage,
        take: query.perPage,
      }),
      this.prisma.duplicateCandidate.count({ where }),
    ]);

    return paginate(
      candidates.map((candidate) => ({
        id: candidate.id,
        score: candidate.score,
        status: candidate.status,
        createdAt: candidate.createdAt.toISOString(),
        primaryJob: toJobSummary(candidate.primaryJob),
        secondaryJob: toJobSummary(candidate.secondaryJob),
      })),
      total,
      query.page,
      query.perPage,
    );
  }

  async resolve(
    id: string,
    dto: ResolveDuplicateDto,
    actor: AuthUser,
    ip?: string | null,
  ): Promise<{ success: true }> {
    const candidate = await this.prisma.duplicateCandidate.findUnique({
      where: { id },
    });
    if (!candidate) {
      throw new NotFoundException('Kandidat duplikat tidak ditemukan.');
    }
    if (candidate.status !== 'PENDING') {
      throw new BadRequestException('Kandidat duplikat ini sudah diproses.');
    }

    if (dto.action === 'IGNORE') {
      await this.prisma.duplicateCandidate.update({
        where: { id },
        data: {
          status: 'IGNORED',
          resolvedById: actor.userId,
          resolvedAt: new Date(),
        },
      });
    } else {
      const keepJobId = dto.keepJobId ?? candidate.primaryJobId;
      if (
        keepJobId !== candidate.primaryJobId &&
        keepJobId !== candidate.secondaryJobId
      ) {
        throw new BadRequestException('keepJobId harus salah satu dari pasangan duplikat.');
      }
      const removeJobId =
        keepJobId === candidate.primaryJobId
          ? candidate.secondaryJobId
          : candidate.primaryJobId;

      await this.prisma.$transaction([
        this.prisma.jobSource.updateMany({
          where: { jobId: removeJobId },
          data: { jobId: keepJobId },
        }),
        this.prisma.job.update({
          where: { id: removeJobId },
          data: { status: JobStatus.ARCHIVED, featured: false },
        }),
        this.prisma.duplicateCandidate.update({
          where: { id },
          data: {
            status: 'MERGED',
            resolvedById: actor.userId,
            resolvedAt: new Date(),
          },
        }),
      ]);
    }

    await this.auditService.log({
      actor,
      action: `duplicate.${dto.action.toLowerCase()}`,
      entityType: 'DuplicateCandidate',
      entityId: id,
      metadata: {
        primaryJobId: candidate.primaryJobId,
        secondaryJobId: candidate.secondaryJobId,
        keepJobId: dto.keepJobId ?? null,
      },
      ip,
    });

    return { success: true };
  }

  async pendingCount(): Promise<number> {
    return this.prisma.duplicateCandidate.count({
      where: { status: 'PENDING' as DuplicateStatus },
    });
  }
}
