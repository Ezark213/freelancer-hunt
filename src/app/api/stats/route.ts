import { NextRequest, NextResponse } from 'next/server';
import { isAuthorized } from '@/lib/auth';
import { getAllRows } from '@/lib/sheets';
import { errorResponse, parseError } from '@/lib/api-error';
import type { Stats } from '@/types';

export async function GET(req: NextRequest) {
  if (!isAuthorized(req)) return errorResponse('Unauthorized', 401);

  try {
    const rows = await getAllRows();
    const stats: Stats = {
      total: rows.length,
      unanalyzed: rows.filter((r) => r.status === '未解析').length,
      noContact: rows.filter((r) => r.status === '連絡先未取得').length,
      completed: rows.filter((r) => r.status === '完了').length,
      skipped: rows.filter((r) => r.status === 'スキップ（社名記載なし）').length,
      excluded: rows.filter((r) => r.status.startsWith('除外')).length,
    };
    return NextResponse.json(stats);
  } catch (e) {
    return errorResponse(parseError(e));
  }
}
