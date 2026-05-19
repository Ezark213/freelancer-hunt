export const config = {
  gcp: {
    projectId: process.env.GCP_PROJECT_ID!,
    location: process.env.GCP_LOCATION ?? 'us-central1',
    geminiModelId: process.env.GEMINI_MODEL_ID ?? 'gemini-2.0-flash-001',
    engineId: process.env.ENGINE_ID!,
  },
  sheets: {
    spreadsheetId: process.env.SPREADSHEET_ID!,
    sheetName: process.env.SHEET_NAME ?? '業務委託リスト',
  },
  batchSize: 10,
  searchKeywords: [
    'スタートアップ エンジニア 業務委託 募集 -正社員',
    '自社サービス 開発 フリーランス 直案件',
    'ベンチャー 業務委託 エンジニア 採用',
  ],
  excludeSites: [
    'hrmos.co',
    'green-japan.com',
    'wantedly.com',
    'doda.jp',
  ],
} as const;

// Spreadsheet column indices (0-based)
export const COL = {
  FETCHED_AT: 0,    // A
  STATUS: 1,        // B
  STEP1: 2,         // C
  STEP2: 3,         // D
  COMPANY: 4,       // E
  OFFICIAL_SITE: 5, // F
  REQUIREMENTS: 6,  // G
  PHONE: 7,         // H
  EMAIL: 8,         // I
  JOB_URL: 9,       // J
  SNIPPET: 10,      // K
} as const;

export const HEADERS = [
  '取得日時',
  '総合ステータス',
  'ステップ1(解析)',
  'ステップ2(連絡先)',
  '会社名',
  '公式サイト',
  '募集要件(原文)',
  '電話番号',
  'メール',
  '募集URL',
  'スニペット',
];
