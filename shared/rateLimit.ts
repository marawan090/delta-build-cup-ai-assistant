// Per-key fixed-window-ish rate limiter (sliding list of hit timestamps),
// shared by the Node MCP server and the Cloudflare Pages Function.
// In-memory per process/isolate: fine for a single instance / staging;
// use a shared store if the endpoint ever scales horizontally.

export function createRateLimit(limit: number, windowMs = 60_000) {
  const hits = new Map<string, number[]>();
  return (key: string): { ok: boolean; retryAfterSeconds: number } => {
    const now = Date.now();
    const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
    if (recent.length >= limit) {
      const oldest = recent[0] ?? now;
      return { ok: false, retryAfterSeconds: Math.max(1, Math.ceil((windowMs - (now - oldest)) / 1000)) };
    }
    recent.push(now);
    hits.set(key, recent);
    // Opportunistic cleanup so the map cannot grow without bound.
    if (hits.size > 10_000) {
      for (const [k, v] of hits) {
        if (v.every((t) => now - t >= windowMs)) hits.delete(k);
      }
    }
    return { ok: true, retryAfterSeconds: 0 };
  };
}
