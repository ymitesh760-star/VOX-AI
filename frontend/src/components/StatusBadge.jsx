const VARIANTS = {
  High: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
  Medium: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  Low: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  Completed: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  'In Progress': 'bg-blue-500/15 text-blue-300 border-blue-500/30',
  Pending: 'bg-slate-500/15 text-slate-300 border-slate-500/30',
  Processed: 'bg-blue-500/15 text-blue-300 border-blue-500/30',
  Demo: 'bg-violet-500/15 text-violet-300 border-violet-500/30'
};

export default function StatusBadge({ label, variant }) {
  const style = VARIANTS[variant || label] || 'bg-slate-800 text-slate-300 border-slate-700';
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${style}`}
    >
      {label}
    </span>
  );
}
