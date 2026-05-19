// Simple in-memory rate limiter per phase
const lastRun: Record<string, number> = {};
const COOLDOWN_MS = 30_000; // 30 seconds between manual runs

export function checkRateLimit(key: string): boolean {
  const now = Date.now();
  const last = lastRun[key] ?? 0;
  if (now - last < COOLDOWN_MS) return false;
  lastRun[key] = now;
  return true;
}

export function resetRateLimit(key: string): void {
  delete lastRun[key];
}

export function getRemainingMs(key: string): number {
  const last = lastRun[key] ?? 0;
  return Math.max(0, COOLDOWN_MS - (Date.now() - last));
}
