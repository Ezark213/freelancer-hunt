export function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleString('ja-JP', { timeZone: 'Asia/Tokyo' });
  } catch {
    return iso;
  }
}

export function statusColor(status: string): string {
  switch (status) {
    case '完了': return 'bg-green-100 text-green-800';
    case '連絡先未取得': return 'bg-yellow-100 text-yellow-800';
    case '未解析': return 'bg-gray-100 text-gray-700';
    case 'スキップ（社名記載なし）': return 'bg-orange-100 text-orange-700';
    default: return 'bg-red-100 text-red-700';
  }
}
