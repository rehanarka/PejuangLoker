import { Injectable } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import type { AuditLogRecord, Paginated } from '@pejuang-loker/shared';
import { paginate } from '../common/dto/pagination.dto.js';
import { PrismaService } from '../common/prisma/prisma.service.js';
import type { AuditLogQueryDto } from './dto/admin-query.dto.js';

@Injectable()
export class AdminAuditService {
  constructor(private readonly prisma: PrismaService) {}

  async list(query: AuditLogQueryDto): Promise<Paginated<AuditLogRecord>> {
    const where: Prisma.AuditLogWhereInput = {};
    if (query.actor) {
      where.actorEmail = { contains: query.actor, mode: 'insensitive' };
    }
    if (query.action) {
      where.action = { contains: query.action, mode: 'insensitive' };
    }
    if (query.entityType) {
      where.entityType = query.entityType;
    }

    const [logs, total] = await Promise.all([
      this.prisma.auditLog.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (query.page - 1) * query.perPage,
        take: query.perPage,
      }),
      this.prisma.auditLog.count({ where }),
    ]);

    return paginate(
      logs.map((log) => ({
        id: log.id,
        actorId: log.actorId,
        actorEmail: log.actorEmail,
        action: log.action,
        entityType: log.entityType,
        entityId: log.entityId,
        metadata:
          log.metadata && typeof log.metadata === 'object'
            ? (log.metadata as Record<string, unknown>)
            : null,
        ip: log.ip,
        createdAt: log.createdAt.toISOString(),
      })),
      total,
      query.page,
      query.perPage,
    );
  }
}
