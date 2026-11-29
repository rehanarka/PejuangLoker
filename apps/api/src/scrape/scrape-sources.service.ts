import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ScrapeStatus } from '@prisma/client';
import type { ScrapeSourceRecord } from '@pejuang-loker/shared';
import { AuditService } from '../common/audit/audit.service.js';
import type { AuthUser } from '../common/auth/auth.types.js';
import { PrismaService } from '../common/prisma/prisma.service.js';
import { QueueService } from '../common/queue/queue.service.js';
import { assertScrapeUrl } from '../common/utils/url.js';
import type { CreateScrapeSourceDto } from './dto/create-scrape-source.dto.js';
import type { UpdateScrapeSourceDto } from './dto/update-scrape-source.dto.js';

const MAX_USER_SOURCES = 3;
const MIN_USER_FREQUENCY_HOURS = 12;

@Injectable()
export class ScrapeSourcesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditService: AuditService,
    private readonly queueService: QueueService,
  ) {}

  async list(): Promise<ScrapeSourceRecord[]> {
    const sources = await this.prisma.scrapeSource.findMany({
      include: { createdBy: { select: { email: true } } },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });

    return sources.map((source) => this.map(source));
  }

  async listForUser(userId: string): Promise<ScrapeSourceRecord[]> {
    const sources = await this.prisma.scrapeSource.findMany({
      where: { createdById: userId },
      include: { createdBy: { select: { email: true } } },
      orderBy: { createdAt: 'desc' },
    });

    return sources.map((source) => this.map(source));
  }

  async create(
    dto: CreateScrapeSourceDto,
    actor: AuthUser,
    ip?: string | null,
  ): Promise<ScrapeSourceRecord> {
    const url = assertScrapeUrl(dto.url);
    const frequencyHours = dto.frequencyHours ?? 24;

    if (actor.role === 'JOB_SEEKER') {
      const count = await this.prisma.scrapeSource.count({
        where: { createdById: actor.userId },
      });
      if (count >= MAX_USER_SOURCES) {
        throw new BadRequestException(
          `Maksimal ${MAX_USER_SOURCES} referensi scraping per akun.`,
        );
      }
      if (frequencyHours < MIN_USER_FREQUENCY_HOURS) {
        throw new BadRequestException(
          `Jadwal minimal ${MIN_USER_FREQUENCY_HOURS} jam untuk referensi pengguna.`,
        );
      }
    }

    const existing = await this.prisma.scrapeSource.findUnique({
      where: { url },
    });
    if (existing) {
      throw new ConflictException(
        'URL ini sudah terdaftar sebagai sumber scraping.',
      );
    }

    const source = await this.prisma.scrapeSource.create({
      data: {
        url,
        label: dto.label?.trim() || null,
        mode: dto.mode ?? 'LISTING',
        frequencyHours,
        nextRunAt: new Date(),
        createdById: actor.userId,
      },
      include: { createdBy: { select: { email: true } } },
    });

    try {
      await this.queueService.enqueueScrapeSource(source.id);
    } catch {
      // Queue bisa dimatikan saat development; source tetap tersimpan.
    }

    await this.auditService.log({
      actor,
      action: 'scrape-source.create',
      entityType: 'ScrapeSource',
      entityId: source.id,
      metadata: {
        url: source.url,
        frequencyHours: source.frequencyHours,
        mode: source.mode,
      },
      ip,
    });

    return this.map(source);
  }

  async update(
    id: string,
    dto: UpdateScrapeSourceDto,
    actor: AuthUser,
    ip?: string | null,
  ): Promise<ScrapeSourceRecord> {
    const existing = await this.prisma.scrapeSource.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Sumber scraping tidak ditemukan.');
    }

    return this.applyUpdate(existing, dto, actor, ip);
  }

  async updateForUser(
    id: string,
    dto: UpdateScrapeSourceDto,
    actor: AuthUser,
    ip?: string | null,
  ): Promise<ScrapeSourceRecord> {
    const existing = await this.findOwned(id, actor.userId);

    if (dto.frequencyHours && dto.frequencyHours < MIN_USER_FREQUENCY_HOURS) {
      throw new BadRequestException(
        `Jadwal minimal ${MIN_USER_FREQUENCY_HOURS} jam untuk referensi pengguna.`,
      );
    }

    return this.applyUpdate(existing, dto, actor, ip);
  }

  async remove(id: string, actor: AuthUser, ip?: string | null) {
    const existing = await this.prisma.scrapeSource.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Sumber scraping tidak ditemukan.');
    }

    return this.deleteSource(existing, actor, ip);
  }

  async removeForUser(id: string, actor: AuthUser, ip?: string | null) {
    const existing = await this.findOwned(id, actor.userId);
    return this.deleteSource(existing, actor, ip);
  }

  async runNow(id: string, actor: AuthUser, ip?: string | null) {
    const source = await this.prisma.scrapeSource.findUnique({ where: { id } });
    if (!source) {
      throw new NotFoundException('Sumber scraping tidak ditemukan.');
    }

    return this.enqueueSource(source, actor, ip);
  }

  async runNowForUser(id: string, actor: AuthUser, ip?: string | null) {
    const source = await this.findOwned(id, actor.userId);
    return this.enqueueSource(source, actor, ip);
  }

  private async applyUpdate(
    existing: {
      id: string;
      status: ScrapeStatus;
      frequencyHours: number;
    },
    dto: UpdateScrapeSourceDto,
    actor: AuthUser,
    ip?: string | null,
  ): Promise<ScrapeSourceRecord> {
    const frequencyHours = dto.frequencyHours ?? existing.frequencyHours;
    const status = dto.status ?? existing.status;

    let nextRunAt: Date | undefined;
    if (
      dto.status === ScrapeStatus.ACTIVE &&
      existing.status !== ScrapeStatus.ACTIVE
    ) {
      nextRunAt = new Date();
    } else if (dto.frequencyHours) {
      nextRunAt = new Date(Date.now() + frequencyHours * 60 * 60 * 1000);
    }

    const source = await this.prisma.scrapeSource.update({
      where: { id: existing.id },
      data: { status, frequencyHours, mode: dto.mode, nextRunAt },
      include: { createdBy: { select: { email: true } } },
    });

    await this.auditService.log({
      actor,
      action: 'scrape-source.update',
      entityType: 'ScrapeSource',
      entityId: existing.id,
      metadata: { from: existing.status, to: status, frequencyHours },
      ip,
    });

    return this.map(source);
  }

  private async deleteSource(
    existing: { id: string; url: string },
    actor: AuthUser,
    ip?: string | null,
  ) {
    await this.prisma.scrapeSource.delete({ where: { id: existing.id } });
    await this.auditService.log({
      actor,
      action: 'scrape-source.delete',
      entityType: 'ScrapeSource',
      entityId: existing.id,
      metadata: { url: existing.url },
      ip,
    });

    return { success: true as const };
  }

  private async enqueueSource(
    source: { id: string; status: ScrapeStatus; url: string },
    actor: AuthUser,
    ip?: string | null,
  ) {
    if (source.status === ScrapeStatus.PAUSED) {
      throw new BadRequestException(
        'Aktifkan kembali sumber ini sebelum menjalankan.',
      );
    }

    const result = await this.queueService.enqueueScrapeSource(source.id);
    await this.auditService.log({
      actor,
      action: 'scrape-source.run',
      entityType: 'ScrapeSource',
      entityId: source.id,
      metadata: { url: source.url },
      ip,
    });

    return result;
  }

  private async findOwned(id: string, userId: string) {
    const source = await this.prisma.scrapeSource.findFirst({
      where: { id, createdById: userId },
    });
    if (!source) {
      throw new NotFoundException('Sumber scraping tidak ditemukan.');
    }
    return source;
  }

  private map(source: {
    id: string;
    url: string;
    label: string | null;
    mode: string;
    status: ScrapeStatus;
    frequencyHours: number;
    lastRunAt: Date | null;
    nextRunAt: Date;
    lastError: string | null;
    lastJobId: string | null;
    lastFound: number;
    lastImported: number;
    lastSkipped: number;
    successCount: number;
    failureCount: number;
    consecutiveFailures: number;
    createdBy?: { email: string } | null;
    createdAt: Date;
    updatedAt: Date;
  }): ScrapeSourceRecord {
    return {
      id: source.id,
      url: source.url,
      label: source.label,
      mode: source.mode as ScrapeSourceRecord['mode'],
      status: source.status,
      frequencyHours: source.frequencyHours,
      lastRunAt: source.lastRunAt?.toISOString() ?? null,
      nextRunAt: source.nextRunAt.toISOString(),
      lastError: source.lastError,
      lastJobId: source.lastJobId,
      lastFound: source.lastFound,
      lastImported: source.lastImported,
      lastSkipped: source.lastSkipped,
      successCount: source.successCount,
      failureCount: source.failureCount,
      consecutiveFailures: source.consecutiveFailures,
      createdByEmail: source.createdBy?.email ?? null,
      createdAt: source.createdAt.toISOString(),
      updatedAt: source.updatedAt.toISOString(),
    };
  }
}
