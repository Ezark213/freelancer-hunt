import { NextRequest, NextResponse } from 'next/server';
import { isAuthorized } from '@/lib/auth';
import { checkRateLimit } from '@/lib/rate-limit';
import { runHarvest } from '@/lib/harvest';
import { errorResponse, parseError } from '@/lib/api-error';

export async function POST(req: NextRequest) {
  if (!isAuthorized(req)) return errorResponse('Unauthorized', 401);
  if (!checkRateLimit('harvest')) return errorResponse('Rate limit: please wait 30s', 429);

  try {
    const result = await runHarvest();
    return NextResponse.json(result);
  } catch (e) {
    return errorResponse(parseError(e));
  }
}
