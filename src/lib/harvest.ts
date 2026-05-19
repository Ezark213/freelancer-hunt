import { config } from './config';
import { searchWeb } from './discovery';
import { getExistingUrls, appendRows, ensureHeaders } from './sheets';
import { addLog } from './log-store';
import { toJst } from './utils';
import type { HarvestResult } from '@/types';

export async function runHarvest(): Promise<HarvestResult> {
  await ensureHeaders();

  const keywords = config.searchKeywords;
  const keyword = keywords[Math.floor(Math.random() * keywords.length)];
  addLog('harvest', 'info', `検索キーワード: ${keyword}`);

  const excludeSiteFilter = config.excludeSites.map((s) => `-site:${s}`).join(' ');
  const query = `${keyword} ${excludeSiteFilter}`;

  const results = await searchWeb(query, 20);
  addLog('harvest', 'info', `検索結果: ${results.length}件`);

  const existingUrls = await getExistingUrls();
  const newRows: string[][] = [];

  for (const result of results) {
    if (existingUrls.has(result.url)) continue;
    const isExcluded = config.excludeSites.some((s) => result.url.includes(s));
    if (isExcluded) continue;

    newRows.push([
      toJst(),
      '未解析',
      '',
      '',
      '',
      '',
      result.snippet,
      '',
      '',
      result.url,
      result.snippet,
    ]);
    existingUrls.add(result.url);
  }

  if (newRows.length > 0) {
    await appendRows(newRows);
  }

  const added = newRows.length;
  const skipped = results.length - added;
  addLog('harvest', 'info', `追加: ${added}件 / スキップ(重複): ${skipped}件`);

  return { added, skipped, keyword };
}
