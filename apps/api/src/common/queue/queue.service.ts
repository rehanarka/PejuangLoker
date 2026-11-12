import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Queue } from 'bullmq';
import { Redis } from 'ioredis';

export const MAINTENANCE_QUEUE = 'maintenance';

@Injectable()
export class QueueService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(QueueService.name);
  private connection?: Redis;
  private queue?: Queue;

  constructor(private readonly config: ConfigService) {
    const enabled = this.config.get<string>('QUEUE_ENABLED') === 'true';
    if (!enabled) {
      this.logger.log('Queue disabled (QUEUE_ENABLED != true)');
      return;
    }

    const redisUrl = this.config.get<string>('REDIS_URL') ?? 'redis://localhost:6379';
    this.connection = new Redis(redisUrl, {
      maxRetriesPerRequest: null,
      lazyConnect: true,
      enableOfflineQueue: false,
    });
    this.connection.on('error', (error: Error) => {
      this.logger.warn(`Redis error: ${error.message}`);
    });
    this.queue = new Queue(MAINTENANCE_QUEUE, { connection: this.connection });
  }

  async onModuleInit(): Promise<void> {
    if (!this.queue) return;
    try {
      await this.queue.upsertJobScheduler(
        'expire-overdue-jobs',
        { pattern: '0 */6 * * *' },
        { name: 'expire-overdue-jobs', data: {} },
      );
      this.logger.log('Maintenance queue scheduled (every 6 hours)');
    } catch (error) {
      this.logger.warn(
        `Tidak bisa menjadwalkan maintenance job: ${
          error instanceof Error ? error.message : String(error)
        }`,
      );
    }
  }

  async onModuleDestroy(): Promise<void> {
    await this.queue?.close();
    if (this.connection) {
      this.connection.disconnect();
    }
  }
}
