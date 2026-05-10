export type RateLimitResult =
  | { allowed: true }
  | { allowed: false; retryAfterSeconds: number };

export type RateLimiter = {
  consume(key: string, now?: number): RateLimitResult;
};

export function createSlidingWindowLimiter(
  maxRequests: number,
  windowMs: number
): RateLimiter {
  const store = new Map<string, number[]>();

  return {
    consume(key: string, now = Date.now()): RateLimitResult {
      const windowStart = now - windowMs;
      let timestamps = store.get(key);

      if (!timestamps) {
        timestamps = [];
        store.set(key, timestamps);
      }

      // Remove expired timestamps
      while (timestamps.length > 0 && timestamps[0] <= windowStart) {
        timestamps.shift();
      }

      if (timestamps.length >= maxRequests) {
        const oldestInWindow = timestamps[0];
        const retryAfterMs = oldestInWindow + windowMs - now;
        return { allowed: false, retryAfterSeconds: Math.ceil(retryAfterMs / 1000) };
      }

      timestamps.push(now);
      return { allowed: true };
    },
  };
}
