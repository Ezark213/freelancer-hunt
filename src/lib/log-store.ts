import type { LogEntry } from '@/types';

const MAX_ENTRIES = 500;
const logs: LogEntry[] = [];

export function addLog(
  phase: LogEntry['phase'],
  level: LogEntry['level'],
  message: string
): void {
  logs.push({
    timestamp: new Date().toISOString(),
    phase,
    level,
    message,
  });
  if (logs.length > MAX_ENTRIES) {
    logs.splice(0, logs.length - MAX_ENTRIES);
  }
}

export function getLogs(limit = 100): LogEntry[] {
  return logs.slice(-limit);
}

export function clearLogs(): void {
  logs.splice(0, logs.length);
}
