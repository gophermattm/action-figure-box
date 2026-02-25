/**
 * Job state KV abstraction.
 * - Dev: in-memory Map (NOTE: resets on each Vercel cold start in prod)
 * - Production: Upstash Redis via @upstash/redis
 *
 * TTL for job records: 2 hours.
 */

import type { JobRecord } from "@/types";

const JOB_TTL_SECONDS = 60 * 60 * 2; // 2 hours

// ─── Local (dev) store ────────────────────────────────────────────────────────

const localStore = new Map<string, JobRecord>();

// ─── KV interface ─────────────────────────────────────────────────────────────

async function getRedis() {
  const { Redis } = await import("@upstash/redis");
  return new Redis({
    url: process.env.UPSTASH_REDIS_REST_URL!,
    token: process.env.UPSTASH_REDIS_REST_TOKEN!,
  });
}

const useLocal = process.env.USE_LOCAL_KV === "true";

export async function kvSet(jobId: string, record: JobRecord): Promise<void> {
  if (useLocal) {
    localStore.set(jobId, record);
    return;
  }
  const redis = await getRedis();
  await redis.set(`job:${jobId}`, JSON.stringify(record), {
    ex: JOB_TTL_SECONDS,
  });
}

export async function kvGet(jobId: string): Promise<JobRecord | null> {
  if (useLocal) {
    return localStore.get(jobId) ?? null;
  }
  const redis = await getRedis();
  const raw = await redis.get<string>(`job:${jobId}`);
  if (!raw) return null;
  return typeof raw === "string" ? JSON.parse(raw) : (raw as JobRecord);
}

export async function kvUpdate(
  jobId: string,
  patch: Partial<JobRecord>
): Promise<void> {
  const existing = await kvGet(jobId);
  if (!existing) throw new Error(`Job ${jobId} not found`);
  await kvSet(jobId, { ...existing, ...patch });
}
