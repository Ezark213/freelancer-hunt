import { timingSafeEqual } from 'crypto';
import { NextRequest } from 'next/server';

const ALLOWED_HOSTS = ['127.0.0.1:3000', 'localhost:3000'];

function isFromBrowser(req: NextRequest): boolean {
  const referer = req.headers.get('referer') ?? '';
  return ALLOWED_HOSTS.some((h) => referer.includes(h));
}

function hasValidApiKey(req: NextRequest): boolean {
  const secret = process.env.API_SECRET_KEY;
  if (!secret) return false;
  const key = req.headers.get('x-api-key') ?? '';
  if (key.length === 0) return false;
  try {
    const a = Buffer.from(key.padEnd(secret.length));
    const b = Buffer.from(secret);
    return timingSafeEqual(a, b) && key === secret;
  } catch {
    return false;
  }
}

export function isAuthorized(req: NextRequest): boolean {
  return isFromBrowser(req) || hasValidApiKey(req);
}
