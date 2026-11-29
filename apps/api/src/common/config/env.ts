import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  DATABASE_URL: z
    .string()
    .default('postgresql://pejuang:pejuang@localhost:5432/pejuang_loker?schema=public'),
  JWT_SECRET: z.string().default('dev-only-secret-change-me-in-production'),
  WEB_ORIGIN: z.string().default('http://localhost:3000'),
  API_PORT: z.coerce.number().int().positive().default(3001),
  PORT: z.coerce.number().int().positive().optional(),
  REDIS_URL: z.string().default('redis://localhost:6379'),
  QUEUE_ENABLED: z.enum(['true', 'false']).default('false'),
  COOKIE_SECURE: z.enum(['true', 'false']).optional(),
  COOKIE_SAME_SITE: z.enum(['lax', 'strict', 'none']).optional(),
});

export type Env = z.infer<typeof envSchema>;

export function validateEnv(config: Record<string, unknown>): Env {
  const parsed = envSchema.safeParse(config);

  if (!parsed.success) {
    const details = parsed.error.issues
      .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
      .join('; ');
    throw new Error(`Konfigurasi environment tidak valid: ${details}`);
  }

  if (
    parsed.data.NODE_ENV === 'production' &&
    parsed.data.JWT_SECRET === 'dev-only-secret-change-me-in-production'
  ) {
    throw new Error('JWT_SECRET wajib diisi dengan nilai acak yang kuat di production.');
  }

  return parsed.data;
}
