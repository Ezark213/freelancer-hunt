interface Props {
  label: string;
  value: number | string;
  color?: string;
}

export default function StatCard({ label, value, color = 'bg-white' }: Props) {
  return (
    <div className={`${color} rounded-lg shadow p-4 flex flex-col items-center`}>
      <span className="text-3xl font-bold">{value}</span>
      <span className="text-sm text-gray-500 mt-1">{label}</span>
    </div>
  );
}
