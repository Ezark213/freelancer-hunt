import { config } from '@/lib/config';

export default function SettingsPage() {
  const vars = [
    { key: 'GCP_PROJECT_ID', value: process.env.GCP_PROJECT_ID },
    { key: 'GCP_LOCATION', value: process.env.GCP_LOCATION },
    { key: 'GEMINI_MODEL_ID', value: process.env.GEMINI_MODEL_ID },
    { key: 'ENGINE_ID', value: process.env.ENGINE_ID },
    { key: 'SPREADSHEET_ID', value: process.env.SPREADSHEET_ID },
    { key: 'SHEET_NAME', value: process.env.SHEET_NAME },
    { key: 'GOOGLE_APPLICATION_CREDENTIALS', value: process.env.GOOGLE_APPLICATION_CREDENTIALS },
    { key: 'API_SECRET_KEY', value: process.env.API_SECRET_KEY ? '***（設定済み）' : '（未設定）' },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">設定確認</h1>

      <div className="bg-white rounded-lg shadow p-4 mb-6">
        <h2 className="font-semibold mb-3">環境変数</h2>
        <table className="text-sm w-full">
          <thead>
            <tr className="text-left border-b">
              <th className="py-1 pr-6">変数名</th>
              <th className="py-1">値</th>
            </tr>
          </thead>
          <tbody>
            {vars.map((v) => (
              <tr key={v.key} className="border-b">
                <td className="py-1.5 pr-6 font-mono text-xs">{v.key}</td>
                <td className={`py-1.5 font-mono text-xs ${v.value ? 'text-green-700' : 'text-red-500'}`}>
                  {v.value ?? '（未設定）'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="bg-white rounded-lg shadow p-4 mb-6">
        <h2 className="font-semibold mb-3">検索キーワード</h2>
        <ul className="list-disc list-inside text-sm space-y-1">
          {config.searchKeywords.map((k) => (
            <li key={k} className="text-gray-700">{k}</li>
          ))}
        </ul>
      </div>

      <div className="bg-white rounded-lg shadow p-4">
        <h2 className="font-semibold mb-3">除外サイト</h2>
        <ul className="list-disc list-inside text-sm space-y-1">
          {config.excludeSites.map((s) => (
            <li key={s} className="text-gray-700">{s}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
