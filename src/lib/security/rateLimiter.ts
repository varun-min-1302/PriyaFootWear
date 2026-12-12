interface RateLimitBucket {
  count: number;
  resetAt: number;
}

const buckets = new Map<string, RateLimitBucket>();

/**
 * Simple fixed-window in-memory rate limiter for lightweight abuse protection
 * on public Server Actions (per runtime instance).
 */
export function checkRateLimit(
  key: string,
  maxRequests: number,
  windowMs: number
): boolean {
  const now = Date.now();
  const existing = buckets.get(key);

  // Opportunistic cleanup to keep memory bounded
  if (buckets.size > 5000) {
    for (const [entryKey, bucket] of buckets.entries()) {
      if (bucket.resetAt <= now) {
        buckets.delete(entryKey);
      }
    }
  }

  if (!existing || existing.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }

  if (existing.count >= maxRequests) {
    return false;
  }

  existing.count += 1;
  return true;
}

export function resetRateLimitsForTests(): void {
  buckets.clear();
}
