import { NextRequest, NextResponse } from 'next/server';
import { isAuthorized } from '@/lib/auth';
import { getLogs } from '@/lib/log-store';
import { errorResponse } from '@/lib/api-error';

export async function GET(req: NextRequest) {
  if (!isAuthorized(req)) return errorResponse('Unauthorized', 401);

  const limit = parseInt(req.nextUrl.searchParams.get('limit') ?? '100', 10);
  return NextResponse.json(getLogs(Math.min(limit, 500)));
}
