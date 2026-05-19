import { NextResponse } from 'next/server';

export function errorResponse(message: string, status = 500) {
  return NextResponse.json({ error: message }, { status });
}

export function parseError(e: unknown): string {
  if (e instanceof Error) return e.message;
  return String(e);
}
