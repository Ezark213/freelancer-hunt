'use client';
import { useState, useEffect, useRef } from 'react';
import type { LogEntry } from '@/types';

interface PhaseState {
  loading: boolean;
  result: string;
}

function usePhase(endpoint: string) {
  const [state, setState] = useState<PhaseState>({ loading: false, result: '' });

  const run = async () => {
    setState({ loading: true, result: '' });
    try {
      const res = await fetch(`/api/${endpoint}`, { method: 'POST' });
      const data = await res.json();
      setState({ loading: false, result: JSON.stringify(data, null, 2) });
    } catch (e) {
      setState({ loading: false, result: `エラー: ${e}` });
    }
  };

  return { ...state, run };
}

export default function RunPage() {
  const harvest = usePhase('harvest');
  const analyze = usePhase('analyze');
  const contact = usePhase('contact');

  const [logs, setLogs] = useState<LogEntry[]>([]);
  const logsEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchLogs = () =>
      fetch('/api/logs?limit=100')
        .then((r) => r.json())
        .then(setLogs)
        .catch(() => {});
    fetchLogs();
    const id = setInterval(fetchLogs, 3000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    logsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  const phases = [
    { label: 'Phase 1: 収集', desc: 'Discovery Engineで求人URLを収集します', ...harvest },
    { label: 'Phase 2: 解析', desc: '未解析行をGeminiで解析します', ...analyze },
    { label: 'Phase 3: 連絡先取得', desc: '連絡先未取得行の連絡先を取得します', ...contact },
  ];

  const levelColor = (level: string) => {
    if (level === 'error') return 'text-red-400';
    if (level === 'warn') return 'text-yellow-400';
    return 'text-gray-300';
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">実行管理</h1>
      <div className="grid md:grid-cols-3 gap-4 mb-8">
        {phases.map((p) => (
          <div key={p.label} className="bg-white rounded-lg shadow p-4">
            <h2 className="font-semibold mb-1">{p.label}</h2>
            <p className="text-xs text-gray-500 mb-3">{p.desc}</p>
            <button
              onClick={p.run}
              disabled={p.loading}
              className="w-full bg-indigo-600 text-white text-sm py-1.5 rounded hover:bg-indigo-700 disabled:opacity-50 transition-colors"
            >
              {p.loading ? '実行中…' : '手動実行'}
            </button>
            {p.result && (
              <pre className="mt-3 text-xs bg-gray-50 p-2 rounded overflow-x-auto">{p.result}</pre>
            )}
          </div>
        ))}
      </div>

      <div className="bg-gray-900 rounded-lg p-4 h-96 overflow-y-auto font-mono text-xs">
        <h2 className="text-white font-semibold mb-2">実行ログ（3秒ごと自動更新）</h2>
        {logs.map((log, i) => (
          <div key={i} className="mb-0.5">
            <span className="text-gray-500">{log.timestamp.slice(11, 19)}</span>{' '}
            <span className="text-indigo-400">[{log.phase}]</span>{' '}
            <span className={levelColor(log.level)}>{log.message}</span>
          </div>
        ))}
        <div ref={logsEndRef} />
      </div>
    </div>
  );
}
