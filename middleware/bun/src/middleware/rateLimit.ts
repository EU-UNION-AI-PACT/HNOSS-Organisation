// ============================================================
// HCOS BUN — Rate Limit // GLITCH_DETECTION_PROTOCOL
// ------------------------------------------------------------
// Simple sliding-window limiter keyed by IP address.
// ============================================================

const WINDOW_MS = 60_000;
const MAX_REQUESTS = 120;

const buckets = new Map<string, number[]>();

export function allow(ip: string): boolean {
  const now = Date.now();
  const arr = buckets.get(ip) ?? [];
  const recent = arr.filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_REQUESTS) {
    buckets.set(ip, recent);
    return false;
  }
  recent.push(now);
  buckets.set(ip, recent);
  return true;
}
