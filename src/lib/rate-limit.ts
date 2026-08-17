type RateLimitResult = {
  ok: boolean;
  remaining: number;
  retryAfterSec: number;
};

const hits = new Map<string, number[]>();
let ops = 0;

export function rateLimit(
  key: string,
  limit: number,
  windowMs: number,
): RateLimitResult {
  const now = Date.now();
  const windowStart = now - windowMs;
  const timestamps = (hits.get(key) ?? []).filter((time) => time > windowStart);

  if (timestamps.length >= limit) {
    hits.set(key, timestamps);
    const retryAfterMs = timestamps[0] + windowMs - now;
    return {
      ok: false,
      remaining: 0,
      retryAfterSec: Math.max(1, Math.ceil(retryAfterMs / 1000)),
    };
  }

  timestamps.push(now);
  hits.set(key, timestamps);

  if (++ops % 200 === 0) sweep(windowStart);

  return {
    ok: true,
    remaining: limit - timestamps.length,
    retryAfterSec: 0,
  };
}

function sweep(windowStart: number) {
  for (const [key, timestamps] of hits) {
    const fresh = timestamps.filter((time) => time > windowStart);
    if (fresh.length === 0) hits.delete(key);
    else hits.set(key, fresh);
  }
}

export function clientIp(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for");
  return (
    forwarded?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown"
  );
}
