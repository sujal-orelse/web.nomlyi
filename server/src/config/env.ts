import crypto from 'node:crypto';
import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().int().positive().default(3000),
  APP_URL: z.string().optional().default('http://localhost:3000'),
  ALLOWED_ORIGINS: z.string().optional().default(''),
  ADMIN_PASSCODE: z.string().optional().default(''),
  ADMIN_EMAIL: z.string().email().optional().default('concierge@koraliving.in'),
  SESSION_SECRET: z.string().optional().default(''),
});

const parsed = envSchema.safeParse(process.env);
const rawEnv = parsed.success ? parsed.data : envSchema.parse({});

// Runtime fallback secret in memory only (never written to disk or .env.example)
const runtimeSigningSecret = rawEnv.SESSION_SECRET.trim() || crypto.randomBytes(32).toString('hex');

export const env = {
  ...rawEnv,
  signingSecret: runtimeSigningSecret,
  allowedOrigins: rawEnv.ALLOWED_ORIGINS
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean),
};
