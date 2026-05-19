export type RowStatus =
  | '未解析'
  | '連絡先未取得'
  | '完了'
  | 'スキップ（社名記載なし）'
  | '除外(正社員等)'
  | '除外(重複)';

export interface SheetRow {
  rowIndex: number;
  fetchedAt: string;
  status: RowStatus;
  step1: string;
  step2: string;
  companyName: string;
  officialSite: string;
  requirements: string;
  phone: string;
  email: string;
  jobUrl: string;
  snippet: string;
}

export interface HarvestResult {
  added: number;
  skipped: number;
  keyword: string;
}

export interface AnalyzeResult {
  processed: number;
  skipped: number;
  errors: number;
}

export interface ContactResult {
  processed: number;
  found: number;
  errors: number;
}

export interface LogEntry {
  timestamp: string;
  phase: 'harvest' | 'analyze' | 'contact' | 'system';
  level: 'info' | 'warn' | 'error';
  message: string;
}

export interface Stats {
  total: number;
  unanalyzed: number;
  noContact: number;
  completed: number;
  skipped: number;
  excluded: number;
}
