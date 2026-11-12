import { PrismaClient } from '@prisma/client';
import { Worker } from 'bullmq';
import { config } from 'dotenv';
import { Redis } from 'ioredis';

config({ path: '../../.env' });
config();

const QUEUE_NAME = 'maintenance';
const REDIS_URL = process.env.REDIS_URL ?? 'redis://localhost:6379';

const prisma = new PrismaClient();

const connection = new Redis(REDIS_URL, { maxRetriesPerRequest: null });

connection.on('error', (error: Error) => {
  console.error(`[worker] Redis error: ${error.message}`);
});

async function expireOverdueJobs(): Promise<{ expired: number }> {
  const result = await prisma.job.updateMany({
    where: {
      status: 'ACTIVE',
      deadline: { lt: new Date() },
    },
    data: { status: 'EXPIRED' },
  });

  return { expired: result.count };
}

const worker = new Worker(
  QUEUE_NAME,
  async (job) => {
    switch (job.name) {
      case 'expire-overdue-jobs': {
        const result = await expireOverdueJobs();
        console.log(
          `[worker] expire-overdue-jobs selesai: ${result.expired} lowongan kedaluwarsa`,
        );
        return result;
      }
      default:
        console.warn(`[worker] Job tidak dikenal: ${job.name}`);
        return { skipped: true };
    }
  },
  { connection },
);

worker.on('completed', (job) => {
  console.log(`[worker] Job ${job.id} (${job.name}) selesai.`);
});

worker.on('failed', (job, error) => {
  console.error(`[worker] Job ${job?.id} (${job?.name}) gagal: ${error.message}`);
});

async function shutdown(signal: string): Promise<void> {
  console.log(`[worker] Menerima ${signal}, menutup worker...`);
  await worker.close();
  connection.disconnect();
  await prisma.$disconnect();
  process.exit(0);
}

process.on('SIGINT', () => void shutdown('SIGINT'));
process.on('SIGTERM', () => void shutdown('SIGTERM'));

console.log(`[worker] Menunggu job pada queue "${QUEUE_NAME}" (${REDIS_URL})`);
