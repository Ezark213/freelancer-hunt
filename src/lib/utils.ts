import dns from 'dns/promises';
import net from 'net';

const PRIVATE_RANGES = [
  /^10\./,
  /^127\./,
  /^169\.254\./,
  /^172\.(1[6-9]|2\d|3[01])\./,
  /^192\.168\./,
  /^::1$/,
  /^fc00:/,
  /^fe80:/,
];

function isPrivateIp(ip: string): boolean {
  return PRIVATE_RANGES.some((r) => r.test(ip));
}

export async function safeUrl(rawUrl: string): Promise<URL> {
  const url = new URL(rawUrl);
  if (!['http:', 'https:'].includes(url.protocol)) {
    throw new Error('Invalid protocol');
  }
  const port = url.port ? parseInt(url.port) : url.protocol === 'https:' ? 443 : 80;
  if (port !== 80 && port !== 443) {
    throw new Error('Port not allowed');
  }
  const addresses = await dns.lookup(url.hostname, { all: true }).catch(() => []);
  for (const { address, family } of addresses) {
    if (family === 6 && !net.isIPv6(address)) continue;
    if (isPrivateIp(address)) throw new Error('SSRF blocked: private IP');
  }
  return url;
}

export function toJst(date: Date = new Date()): string {
  return date.toLocaleString('ja-JP', { timeZone: 'Asia/Tokyo' });
}

export function sleep(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}

export function truncate(text: string, maxLen: number): string {
  return text.length > maxLen ? text.slice(0, maxLen) + '…' : text;
}
