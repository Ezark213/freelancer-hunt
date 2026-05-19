'use client';
import { useEffect, useState } from 'react';
import StatusBadge from '@/components/StatusBadge';
import { formatDate } from '@/lib/utils-client';
import type { SheetRow } from '@/types';

export default function ListPage() {
  const [rows, setRows] = useState<SheetRow[]>([]);
  const [filter, setFilter] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/sheets')
      .then((r) => r.json())
      .then((data) => { setRows(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const filtered = filter
    ? rows.filter(
        (r) =>
          r.companyName.includes(filter) ||
          r.status.includes(filter) ||
          r.jobUrl.includes(filter)
      )
    : rows;

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold">リスト一覧</h1>
        <span className="text-gray-500 text-sm">{filtered.length} 件</span>
      </div>
      <input
        type="text"
        placeholder="会社名・ステータス・URLで絞り込み"
        className="border rounded px-3 py-1.5 text-sm w-72 mb-4"
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
      />
      {loading ? (
        <p className="text-gray-400">読み込み中…</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="text-xs w-full bg-white shadow rounded">
            <thead className="bg-gray-100 text-left">
              <tr>
                {['取得日時', 'ステータス', '会社名', '電話番号', 'メール', '公式サイト', '募集URL'].map(
                  (h) => (
                    <th key={h} className="px-3 py-2 font-semibold whitespace-nowrap">
                      {h}
                    </th>
                  )
                )}
              </tr>
            </thead>
            <tbody>
              {filtered.map((row) => (
                <tr key={row.rowIndex} className="border-t hover:bg-gray-50">
                  <td className="px-3 py-1.5 whitespace-nowrap">{formatDate(row.fetchedAt)}</td>
                  <td className="px-3 py-1.5 whitespace-nowrap">
                    <StatusBadge status={row.status} />
                  </td>
                  <td className="px-3 py-1.5 max-w-[160px] truncate">{row.companyName}</td>
                  <td className="px-3 py-1.5 whitespace-nowrap">{row.phone}</td>
                  <td className="px-3 py-1.5 whitespace-nowrap">{row.email}</td>
                  <td className="px-3 py-1.5 max-w-[140px] truncate">
                    {row.officialSite && (
                      <a href={row.officialSite} target="_blank" rel="noreferrer" className="text-indigo-600 hover:underline">
                        {row.officialSite}
                      </a>
                    )}
                  </td>
                  <td className="px-3 py-1.5 max-w-[140px] truncate">
                    <a href={row.jobUrl} target="_blank" rel="noreferrer" className="text-indigo-600 hover:underline">
                      {row.jobUrl}
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
