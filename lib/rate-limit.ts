import 'server-only';

import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';
import { headers } from 'next/headers';
import { logger } from '@/lib/logger';

// ─── Named limiters ──────────────────────────────────────────────────────────
//
// Each name gets its own Redis key prefix so the buckets are independent.
// Tune the limits here — call sites don't need to know the numbers.

type Duration = `${number} ${'s' | 'm' | 'h'}`;
interface LimiterSpec {
  window: Duration;
  max: number;
}

const LIMITER_SPECS = {
  login: { window: '15 m', max: 5 },
  register: { window: '1 h', max: 5 },
  resendVerification: { window: '1 h', max: 3 },
  forgotPassword: { window: '1 h', max: 3 },
} as const satisfies Record<string, LimiterSpec>;

export type RateLimiterName = keyof typeof LIMITER_SPECS;

// ─── Redis client (lazily initialised) ───────────────────────────────────────

const hasUpstashConfig = Boolean(
  process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN,
);

const redis = hasUpstashConfig ? Redis.fromEnv() : null;
const cachedLimiters: Partial<Record<RateLimiterName, Ratelimit>> = {};

function getLimiter(name: RateLimiterName): Ratelimit | null {
  if (!redis) return null;
  const existing = cachedLimiters[name];
  if (existing) return existing;

  const { window, max } = LIMITER_SPECS[name];
  const limiter = new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(max, window),
    analytics: false,
    prefix: `tt:${name}`,
  });
  cachedLimiters[name] = limiter;
  return limiter;
}

// ─── Client IP detection ─────────────────────────────────────────────────────

/**
 * Read the client IP from request headers. In production this is set by
 * Vercel / the proxy via `x-forwarded-for`. In local dev there's no proxy,
 * so all requests share the `"unknown"` bucket — fine for testing.
 *
 * The leftmost entry in `x-forwarded-for` is the original client; the rest
 * are intermediate proxies. The value is untrusted, but acceptable as a
 * rate-limit bucket key (worst case: an attacker rotates IPs and the
 * per-IP limiter loses some teeth — which is why email-based limits exist
 * for the more sensitive flows).
 */
export async function getClientIp(): Promise<string> {
  const h = await headers();
  const forwarded = h.get('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0]?.trim() || 'unknown';
  }
  return h.get('x-real-ip') ?? 'unknown';
}

// ─── Public API ──────────────────────────────────────────────────────────────

export interface RateLimitResult {
  ok: boolean;
  retryAfterSeconds: number;
}

/**
 * Check whether the caller is within the limit for the named bucket.
 *
 * - Returns `{ ok: true }` when the call is allowed.
 * - Returns `{ ok: false, retryAfterSeconds }` when the limit is exceeded.
 *
 * Fails OPEN (always allows) when:
 *  - Upstash env vars aren't configured (local dev without Redis)
 *  - The Redis call throws (network outage, Redis down)
 *
 * Both failure modes log a warning so the problem is visible. Failing open
 * is the right tradeoff here because failing closed would lock users out
 * during any Upstash hiccup — bad UX for a self-inflicted infra issue.
 */
export async function checkRateLimit(
  name: RateLimiterName,
  identifier: string,
): Promise<RateLimitResult> {
  const limiter = getLimiter(name);
  if (!limiter) {
    if (!hasUpstashConfig) {
      logger.warn(`[rate-limit] ${name} skipped — Upstash env not configured.`);
    }
    return { ok: true, retryAfterSeconds: 0 };
  }

  try {
    const result = await limiter.limit(identifier);
    if (result.success) {
      return { ok: true, retryAfterSeconds: 0 };
    }
    const retryAfterSeconds = Math.max(0, Math.ceil((result.reset - Date.now()) / 1000));
    return { ok: false, retryAfterSeconds };
  } catch (error) {
    logger.warn(
      `[rate-limit] ${name} check failed (failing open): ${
        error instanceof Error ? error.message : 'unknown error'
      }`,
    );
    return { ok: true, retryAfterSeconds: 0 };
  }
}

/**
 * Format a retry-after window into a short human-friendly string.
 *  - <60s → "X seconds"
 *  - <60m → "X minutes"
 *  - else → "X hours"
 */
export function formatRetryAfter(seconds: number): string {
  if (seconds < 60) return `${Math.max(1, seconds)} seconds`;
  const minutes = Math.ceil(seconds / 60);
  if (minutes < 60) return `${minutes} minutes`;
  const hours = Math.ceil(minutes / 60);
  return `${hours} hours`;
}
