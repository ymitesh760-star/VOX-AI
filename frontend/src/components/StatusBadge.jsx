const VARIANTS = {
  High: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
  Medium: 'bg-[#E9BFA5]/15 text-[#E9BFA5] border-[#E9BFA5]/30',
  Low: 'bg-[#52E0C0]/15 text-[#52E0C0] border-[#52E0C0]/30',
  Completed: 'bg-[#52E0C0]/15 text-[#52E0C0] border-[#52E0C0]/30',
  'In Progress': 'bg-[#7865FF]/20 text-[#A78BFA] border-[#7865FF]/40',
  Pending: 'bg-[#A5A6C2]/15 text-[#A5A6C2] border-[#A5A6C2]/30',
  Processed: 'bg-[#7865FF]/20 text-[#A78BFA] border-[#7865FF]/40',
  Demo: 'bg-[#A78BFA]/15 text-[#A78BFA] border-[#A78BFA]/30'
};

export default function StatusBadge({ label, variant }) {
  const style =
    VARIANTS[variant || label] || 'bg-[#252640] text-[#A5A6C2] border-[#353759]';
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${style}`}
    >
      {label}
    </span>
  );
}
