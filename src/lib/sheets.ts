import { google } from 'googleapis';
import { getGoogleAuth } from './google-auth';
import { config, COL, HEADERS } from './config';
import type { SheetRow, RowStatus } from '@/types';

function getSheets() {
  const auth = getGoogleAuth();
  return google.sheets({ version: 'v4', auth: auth as never });
}

const { spreadsheetId, sheetName } = config.sheets;
const range = (cols: string) => `${sheetName}!${cols}`;

export async function ensureHeaders(): Promise<void> {
  const sheets = getSheets();
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range: range('A1:K1'),
  });
  if (!res.data.values?.length) {
    await sheets.spreadsheets.values.update({
      spreadsheetId,
      range: range('A1:K1'),
      valueInputOption: 'RAW',
      requestBody: { values: [HEADERS] },
    });
  }
}

export async function getAllRows(): Promise<SheetRow[]> {
  const sheets = getSheets();
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range: range('A2:K'),
  });
  const values = res.data.values ?? [];
  return values.map((row, i) => ({
    rowIndex: i + 2,
    fetchedAt: row[COL.FETCHED_AT] ?? '',
    status: (row[COL.STATUS] ?? '未解析') as RowStatus,
    step1: row[COL.STEP1] ?? '',
    step2: row[COL.STEP2] ?? '',
    companyName: row[COL.COMPANY] ?? '',
    officialSite: row[COL.OFFICIAL_SITE] ?? '',
    requirements: row[COL.REQUIREMENTS] ?? '',
    phone: row[COL.PHONE] ?? '',
    email: row[COL.EMAIL] ?? '',
    jobUrl: row[COL.JOB_URL] ?? '',
    snippet: row[COL.SNIPPET] ?? '',
  }));
}

export async function getExistingUrls(): Promise<Set<string>> {
  const sheets = getSheets();
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range: range('J2:J'),
  });
  const values = res.data.values ?? [];
  return new Set(values.map((r) => r[0] ?? '').filter(Boolean));
}

export async function appendRows(rows: string[][]): Promise<void> {
  const sheets = getSheets();
  await sheets.spreadsheets.values.append({
    spreadsheetId,
    range: range('A:K'),
    valueInputOption: 'RAW',
    insertDataOption: 'INSERT_ROWS',
    requestBody: { values: rows },
  });
}

export async function updateRow(
  rowIndex: number,
  updates: Partial<Record<keyof typeof COL, string>>
): Promise<void> {
  const sheets = getSheets();
  const colKeys = Object.keys(COL) as (keyof typeof COL)[];

  const batchData = Object.entries(updates)
    .map(([key, value]) => {
      const colIdx = COL[key as keyof typeof COL];
      const colLetter = String.fromCharCode(65 + colIdx);
      return {
        range: range(`${colLetter}${rowIndex}`),
        values: [[value]],
      };
    });

  if (!batchData.length) return;

  await sheets.spreadsheets.values.batchUpdate({
    spreadsheetId,
    requestBody: {
      valueInputOption: 'RAW',
      data: batchData,
    },
  });
}
