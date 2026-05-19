import { config } from './config';
import { getAllRows, updateRow } from './sheets';
import { analyzeJobPage } from './gemini';
import { addLog } from './log-store';
import { sleep } from './utils';
import type { AnalyzeResult } from '@/types';

export async function runAnalyze(): Promise<AnalyzeResult> {
  const rows = await getAllRows();
  const targets = rows.filter((r) => r.status === '未解析').slice(0, config.batchSize);

  addLog('analyze', 'info', `解析対象: ${targets.length}件`);

  let processed = 0;
  let skipped = 0;
  let errors = 0;

  for (const row of targets) {
    try {
      const analysis = await analyzeJobPage(row.snippet, row.jobUrl);

      if (!analysis.companyName) {
        await updateRow(row.rowIndex, {
          STATUS: 'スキップ（社名記載なし）',
          STEP1: 'スキップ',
        });
        skipped++;
        addLog('analyze', 'info', `スキップ (社名なし): ${row.jobUrl}`);
      } else if (!analysis.isFreelance) {
        await updateRow(row.rowIndex, {
          STATUS: '除外(正社員等)',
          STEP1: '除外',
          COMPANY: analysis.companyName,
        });
        skipped++;
        addLog('analyze', 'info', `除外 (非業務委託): ${analysis.companyName}`);
      } else {
        await updateRow(row.rowIndex, {
          STATUS: '連絡先未取得',
          STEP1: '完了',
          COMPANY: analysis.companyName,
          REQUIREMENTS: analysis.requirements,
        });
        processed++;
        addLog('analyze', 'info', `解析完了: ${analysis.companyName}`);
      }

      await sleep(500);
    } catch (e) {
      errors++;
      const msg = e instanceof Error ? e.message : String(e);
      addLog('analyze', 'error', `エラー (row ${row.rowIndex}): ${msg}`);
      await updateRow(row.rowIndex, { STEP1: `エラー: ${msg.slice(0, 50)}` });
    }
  }

  return { processed, skipped, errors };
}
