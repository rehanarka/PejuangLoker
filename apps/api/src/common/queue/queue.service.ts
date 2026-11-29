import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Queue } from 'bullmq';
import { Redis } from 'ioredis';

export const MAINTENANCE_QUEUE = 'maintenance';
export const SCRAPE_QUEUE = 'scrape';

@Injectable()
export class QueueService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(QueueService.name);
  private connection?: Redis;
  private queue?: Queue;
  private scrapeQueue?: Queue;

  constructor(private readonly config: ConfigService) {
    const enabled = this.config.get<string>('QUEUE_ENABLED') === 'true';
    if (!enabled) {
      this.logger.log('Queue disabled (QUEUE_ENABLED != true)');
      return;
    }

    const redisUrl =
      this.config.get<string>('REDIS_URL') ?? 'redis://localhost:6379';
    this.connection = new Redis(redisUrl, {
      maxRetriesPerRequest: null,
      lazyConnect: true,
      enableOfflineQueue: false,
    });
    this.connection.on('error', (error: Error) => {
      this.logger.warn(`Redis error: ${error.message}`);
    });

    this.queue = new Queue(MAINTENANCE_QUEUE, { connection: this.connection });
    this.scrapeQueue = new Queue(SCRAPE_QUEUE, { connection: this.connection });
  }

  async onModuleInit(): Promise<void> {
    if (!this.queue || !this.scrapeQueue) return;

    try {
      await this.queue.upsertJobScheduler(
        'expire-overdue-jobs',
        { pattern: '0 */6 * * *' },
        { name: 'expire-overdue-jobs', data: {} },
      );
      await this.scrapeQueue.upsertJobScheduler(
        'scrape-due-sources',
        { pattern: '0 * * * *' },
        { name: 'scrape-due-sources', data: {} },
      );
      await this.scrapeQueue.upsertJobScheduler(
        'scrape-due-searches',
        { pattern: '15 * * * *' },
        { name: 'scrape-due-searches', data: {} },
      );
      this.logger.log(
        'Queues scheduled (maintenance every 6 hours, scrape every hour)',
      );
    } catch (error) {
      this.logger.warn(
        `Tidak bisa menjadwalkan queue job: ${
          error instanceof Error ? error.message : String(error)
        }`,
      );
    }
  }

  async enqueueScrapeSource(sourceId: string): Promise<{
    queued: true;
    jobId: string | undefined;
  }> {
    if (!this.scrapeQueue) {
      throw new ServiceUnavailableException(
        'Queue scraping tidak aktif. Set QUEUE_ENABLED=true dan jalankan Redis.',
      );
    }

    const job = await this.scrapeQueue.add(
      'scrape-source',
      { sourceId },
      { attempts: 1, removeOnComplete: 100, removeOnFail: 100 },
    );

    return { queued: true, jobId: job.id };
  }

  async enqueueScrapeSearch(searchId: string): Promise<{
    queued: true;
    jobId: string | undefined;
  }> {
    if (!this.scrapeQueue) {
      throw new ServiceUnavailableException(
        'Queue scraping tidak aktif. Set QUEUE_ENABLED=true dan jalankan Redis.',
      );
    }

    const job = await this.scrapeQueue.add(
      'scrape-search',
      { searchId },
      { attempts: 1, removeOnComplete: 100, removeOnFail: 100 },
    );

    return { queued: true, jobId: job.id };
  }

  async onModuleDestroy(): Promise<void> {
    await this.queue?.close();
    await this.scrapeQueue?.close();
    if (this.connection) {
      this.connection.disconnect();
    }
  }
}
