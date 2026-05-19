'use client';
import { useEffect, useState } from 'react';
import StatCard from '@/components/StatCard';
import type { Stats } from '@/types';

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/stats')
      .then((r) => r.json())
      .then(setStats)
      .catch((e) => setError(e.message));
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">ダッシュボード</h1>
      {error && <p className="text-red-500 mb-4">{error}</p>}
      {stats ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <StatCard label="総件数" value={stats.total} />
          <StatCard label="未解析" value={stats.unanalyzed} color="bg-gray-100" />
          <StatCard label="連絡先未取得" value={stats.noContact} color="bg-yellow-50" />
          <StatCard label="完了" value={stats.completed} color="bg-green-50" />
          <StatCard label="スキップ" value={stats.skipped} color="bg-orange-50" />
          <StatCard label="除外" value={stats.excluded} color="bg-red-50" />
        </div>
      ) : (
        !error && <p className="text-gray-400">読み込み中…</p>
      )}

      <div className="mt-8 bg-white rounded-lg shadow p-4">
        <h2 className="text-lg font-semibold mb-2">自動実行スケジュール</h2>
        <table className="text-sm w-full">
          <thead>
            <tr className="text-left border-b">
              <th className="py-1 pr-4">フェーズ</th>
              <th className="py-1 pr-4">内容</th>
              <th className="py-1">実行タイミング</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b">
              <td className="py-1 pr-4 font-medium">Phase 1</td>
              <td className="py-1 pr-4">求人収集</td>
              <td className="py-1 text-gray-600">0時・6時・12時・18時</td>
            </tr>
            <tr className="border-b">
              <td className="py-1 pr-4 font-medium">Phase 2</td>
              <td className="py-1 pr-4">求人解析</td>
              <td className="py-1 text-gray-600">毎時0分</td>
            </tr>
            <tr>
              <td className="py-1 pr-4 font-medium">Phase 3</td>
              <td className="py-1 pr-4">連絡先取得</td>
              <td className="py-1 text-gray-600">毎時5分</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
