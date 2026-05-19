import { config } from './config';
import { getAllRows, updateRow } from './sheets';
import { searchWeb } from './discovery';
import { extractContactInfo } from './gemini';
import { addLog } from './log-store';
import { sleep } from './utils';
import type { ContactResult } from '@/types';

export async function runContact(): Promise<ContactResult> {
  const rows = await getAllRows();
  const targets = rows
    .filter((r) => r.status === '連絡先未取得' && r.companyName)
    .slice(0, config.batchSize);

  addLog('contact', 'info', `連絡先取得対象: ${targets.length}件`);

  let processed = 0;
  let found = 0;
  let errors = 0;

  for (const row of targets) {
    try {
      const query = `${row.companyName} 会社概要 電話番号 メール`;
      const results = await searchWeb(query, 5);

      const combinedText = results.map((r) => `${r.url}\n${r.snippet}`).join('\n\n');
      const contact = await extractContactInfo(combinedText);

      const hasContact = !!(contact.phone || contact.email);
      const newStatus = hasContact ? '完了' : '連絡先未取得';

      await updateRow(row.rowIndex, {
        STATUS: newStatus,
        STEP2: hasContact ? '完了' : '連絡先なし',
        OFFICIAL_SITE: contact.officialSite,
        PHONE: contact.phone,
        EMAIL: contact.email,
      });

      processed++;
      if (hasContact) {
        found++;
        addLog('contact', 'info', `連絡先取得: ${row.companyName} TEL:${contact.phone} MAIL:${contact.email}`);
      } else {
        addLog('contact', 'info', `連絡先なし: ${row.companyName}`);
      }

      await sleep(800);
    } catch (e) {
      errors++;
      const msg = e instanceof Error ? e.message : String(e);
      addLog('contact', 'error', `エラー (row ${row.rowIndex}): ${msg}`);
      await updateRow(row.rowIndex, { STEP2: `エラー: ${msg.slice(0, 50)}` });
    }
  }

  return { processed, found, errors };
}
