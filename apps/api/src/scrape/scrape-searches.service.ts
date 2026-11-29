import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ScrapeStatus } from '@prisma/client';
import type { ScrapeSearchRecord } from '@pejuang-loker/shared';
import { AuditService } from '../common/audit/audit.service.js';
import type { AuthUser } from '../common/auth/auth.types.js';
import { PrismaService } from '../common/prisma/prisma.service.js';
import { QueueService } from '../common/queue/queue.service.js';
import type { CreateScrapeSearchDto } from './dto/create-scrape-search.dto.js';
import type { UpdateScrapeSearchDto } from './dto/update-scrape-search.dto.js';

const MAX_USER_SEARCHES = 5;
const MIN_USER_FREQUENCY_HOURS = 12;

@Injectable()
export class ScrapeSearchesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditService: AuditService,
    private readonly queueService: QueueService,
  ) {}

  async list(): Promise<ScrapeSearchRecord[]> {
    const searches = await this.prisma.scrapeSearch.findMany({
      include: { createdBy: { select: { email: true } } },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });

    return searches.map((search) => this.map(search));
  }

  async listForUser(userId: string): Promise<ScrapeSearchRecord[]> {
    const searches = await this.prisma.scrapeSearch.findMany({
      where: { createdById: userId },
      include: { createdBy: { select: { email: true } } },
      orderBy: { createdAt: 'desc' },
    });

    return searches.map((search) => this.map(search));
  }

  async create(
    dto: CreateScrapeSearchDto,
    actor: AuthUser,
    ip?: string | null,
  ): Promise<ScrapeSearchRecord> {
    const keyword = dto.keyword.trim().replace(/\s+/g, ' ');
    const location = dto.location?.trim() || 'Indonesia';
    const pages = dto.pages ?? 1;
    const frequencyHours = dto.frequencyHours ?? 24;

    if (keyword.length < 2) {
      throw new BadRequestException('Kata kunci minimal 2 karakter.');
    }

    if (actor.role === 'JOB_SEEKER') {
      const count = await this.prisma.scrapeSearch.count({
        where: { createdById: actor.userId },
      });
      if (count >= MAX_USER_SEARCHES) {
        throw new BadRequestException(
          `Maksimal ${MAX_USER_SEARCHES} pencarian per akun.`,
        );
      }
      if (frequencyHours < MIN_USER_FREQUENCY_HOURS) {
        throw new BadRequestException(
          `Jadwal minimal ${MIN_USER_FREQUENCY_HOURS} jam untuk pencarian pengguna.`,
        );
      }
    }

    const existing = await this.prisma.scrapeSearch.findUnique({
      where: {
        createdById_keyword_location: {
          createdById: actor.userId,
          keyword,
          location,
        },
      },
    });
    if (existing) {
      const search = await this.prisma.scrapeSearch.update({
        where: { id: existing.id },
        data: {
          status: ScrapeStatus.ACTIVE,
          pages,
          frequencyHours,
          nextRunAt: new Date(),
        },
        include: { createdBy: { select: { email: true } } },
      });

      try {
        await this.queueService.enqueueScrapeSearch(search.id);
      } catch {
        // Queue bisa dimatikan saat development; preferensi tetap tersimpan.
      }

      await this.auditService.log({
        actor,
        action: 'scrape-search.update',
        entityType: 'ScrapeSearch',
        entityId: search.id,
        metadata: { keyword, location, pages, frequencyHours },
        ip,
      });

      return this.map(search);
    }

    const search = await this.prisma.scrapeSearch.create({
      data: {
        keyword,
        location,
        pages,
        frequencyHours,
        nextRunAt: new Date(),
        createdById: actor.userId,
      },
      include: { createdBy: { select: { email: true } } },
    });

    try {
      await this.queueService.enqueueScrapeSearch(search.id);
    } catch {
      // Queue bisa dimatikan saat development; pencarian tetap tersimpan.
    }

    await this.auditService.log({
      actor,
      action: 'scrape-search.create',
      entityType: 'ScrapeSearch',
      entityId: search.id,
      metadata: { keyword, location, pages, frequencyHours },
      ip,
    });

    return this.map(search);
  }

  async update(
    id: string,
    dto: UpdateScrapeSearchDto,
    actor: AuthUser,
    ip?: string | null,
  ): Promise<ScrapeSearchRecord> {
    const existing = await this.prisma.scrapeSearch.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Pencarian tidak ditemukan.');
    }

    return this.applyUpdate(existing, dto, actor, ip);
  }

  async updateForUser(
    id: string,
    dto: UpdateScrapeSearchDto,
    actor: AuthUser,
    ip?: string | null,
  ): Promise<ScrapeSearchRecord> {
    const existing = await this.findOwned(id, actor.userId);

    if (dto.frequencyHours && dto.frequencyHours < MIN_USER_FREQUENCY_HOURS) {
      throw new BadRequestException(
        `Jadwal minimal ${MIN_USER_FREQUENCY_HOURS} jam untuk pencarian pengguna.`,
      );
    }

    return this.applyUpdate(existing, dto, actor, ip);
  }

  async remove(id: string, actor: AuthUser, ip?: string | null) {
    const existing = await this.prisma.scrapeSearch.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Pencarian tidak ditemukan.');
    }

    return this.deleteSearch(existing, actor, ip);
  }

  async removeForUser(id: string, actor: AuthUser, ip?: string | null) {
    const existing = await this.findOwned(id, actor.userId);
    return this.deleteSearch(existing, actor, ip);
  }

  async runNow(id: string, actor: AuthUser, ip?: string | null) {
    const search = await this.prisma.scrapeSearch.findUnique({ where: { id } });
    if (!search) {
      throw new NotFoundException('Pencarian tidak ditemukan.');
    }

    return this.enqueueSearch(search, actor, ip);
  }

  async runNowForUser(id: string, actor: AuthUser, ip?: string | null) {
    const search = await this.findOwned(id, actor.userId);
    return this.enqueueSearch(search, actor, ip);
  }

  private async applyUpdate(
    existing: {
      id: string;
      status: ScrapeStatus;
      frequencyHours: number;
      keyword: string;
      location: string;
    },
    dto: UpdateScrapeSearchDto,
    actor: AuthUser,
    ip?: string | null,
  ): Promise<ScrapeSearchRecord> {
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

    const search = await this.prisma.scrapeSearch.update({
      where: { id: existing.id },
      data: { status, frequencyHours, pages: dto.pages, nextRunAt },
      include: { createdBy: { select: { email: true } } },
    });

    await this.auditService.log({
      actor,
      action: 'scrape-search.update',
      entityType: 'ScrapeSearch',
      entityId: existing.id,
      metadata: {
        keyword: existing.keyword,
        location: existing.location,
        from: existing.status,
        to: status,
        frequencyHours,
      },
      ip,
    });

    return this.map(search);
  }

  private async deleteSearch(
    existing: { id: string; keyword: string; location: string },
    actor: AuthUser,
    ip?: string | null,
  ) {
    await this.prisma.scrapeSearch.delete({ where: { id: existing.id } });
    await this.auditService.log({
      actor,
      action: 'scrape-search.delete',
      entityType: 'ScrapeSearch',
      entityId: existing.id,
      metadata: { keyword: existing.keyword, location: existing.location },
      ip,
    });

    return { success: true as const };
  }

  private async enqueueSearch(
    search: { id: string; status: ScrapeStatus; keyword: string; location: string },
    actor: AuthUser,
    ip?: string | null,
  ) {
    if (search.status === ScrapeStatus.PAUSED) {
      throw new BadRequestException('Aktifkan kembali pencarian sebelum menjalankan.');
    }

    const result = await this.queueService.enqueueScrapeSearch(search.id);
    await this.auditService.log({
      actor,
      action: 'scrape-search.run',
      entityType: 'ScrapeSearch',
      entityId: search.id,
      metadata: { keyword: search.keyword, location: search.location },
      ip,
    });

    return result;
  }

  private async findOwned(id: string, userId: string) {
    const search = await this.prisma.scrapeSearch.findFirst({
      where: { id, createdById: userId },
    });
    if (!search) {
      throw new NotFoundException('Pencarian tidak ditemukan.');
    }
    return search;
  }

  private map(source: {
    id: string;
    keyword: string;
    location: string;
    pages: number;
    status: ScrapeStatus;
    frequencyHours: number;
    lastRunAt: Date | null;
    nextRunAt: Date;
    lastError: string | null;
    lastFound: number;
    lastImported: number;
    lastSkipped: number;
    successCount: number;
    failureCount: number;
    consecutiveFailures: number;
    createdBy?: { email: string } | null;
    createdAt: Date;
    updatedAt: Date;
  }): ScrapeSearchRecord {
    return {
      id: source.id,
      keyword: source.keyword,
      location: source.location,
      pages: source.pages,
      status: source.status,
      frequencyHours: source.frequencyHours,
      lastRunAt: source.lastRunAt?.toISOString() ?? null,
      nextRunAt: source.nextRunAt.toISOString(),
      lastError: source.lastError,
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
