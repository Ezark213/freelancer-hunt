'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const links = [
  { href: '/', label: 'ダッシュボード' },
  { href: '/list', label: 'リスト一覧' },
  { href: '/run', label: '実行管理' },
  { href: '/settings', label: '設定確認' },
];

export default function NavBar() {
  const pathname = usePathname();
  return (
    <nav className="bg-indigo-700 text-white px-6 py-3 flex gap-6 items-center shadow">
      <span className="font-bold text-lg mr-4">freelancer-hunt</span>
      {links.map((l) => (
        <Link
          key={l.href}
          href={l.href}
          className={`text-sm hover:text-indigo-200 transition-colors ${
            pathname === l.href ? 'border-b-2 border-white pb-0.5' : ''
          }`}
        >
          {l.label}
        </Link>
      ))}
    </nav>
  );
}
