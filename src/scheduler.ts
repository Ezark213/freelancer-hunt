import cron from 'node-cron';
import { runHarvest } from './lib/harvest';
import { runAnalyze } from './lib/analyze';
import { runContact } from './lib/contact';
import { addLog } from './lib/log-store';

function wrap(phase: 'harvest' | 'analyze' | 'contact', fn: () => Promise<unknown>) {
  return async () => {
    addLog(phase, 'info', `スケジュール実行開始`);
    try {
      const result = await fn();
      addLog(phase, 'info', `完了: ${JSON.stringify(result)}`);
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      addLog(phase, 'error', `スケジュール実行エラー: ${msg}`);
    }
  };
}

export function startScheduler(): void {
  // Phase 1: 0時・6時・12時・18時
  cron.schedule('0 */6 * * *', wrap('harvest', runHarvest), { timezone: 'Asia/Tokyo' });
  // Phase 2: 毎時0分
  cron.schedule('0 * * * *', wrap('analyze', runAnalyze), { timezone: 'Asia/Tokyo' });
  // Phase 3: 毎時5分
  cron.schedule('5 * * * *', wrap('contact', runContact), { timezone: 'Asia/Tokyo' });

  addLog('system', 'info', 'スケジューラー起動完了');
}
