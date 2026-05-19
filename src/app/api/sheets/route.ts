import { NextRequest, NextResponse } from 'next/server';
import { isAuthorized } from '@/lib/auth';
import { getAllRows } from '@/lib/sheets';
import { errorResponse, parseError } from '@/lib/api-error';

export async function GET(req: NextRequest) {
  if (!isAuthorized(req)) return errorResponse('Unauthorized', 401);

  try {
    const rows = await getAllRows();
    return NextResponse.json(rows);
  } catch (e) {
    return errorResponse(parseError(e));
  }
}
