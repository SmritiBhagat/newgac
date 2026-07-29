const styles = {
  available:  "border-emerald-500/40 text-emerald-400 bg-emerald-500/5",
  assigned:   "border-blue-500/40   text-blue-400   bg-blue-500/5",
  in_repair:  "border-amber-500/40  text-amber-400  bg-amber-500/5",
  retired:    "border-red-500/40    text-red-400    bg-red-500/5",
};

export function StatusBadge({ status, className = "" }) {
  const s = styles[status] || "border-zinc-700 text-zinc-400";
  const label = (status || "unknown").replace("_", " ");
  return (
    <span
      data-testid={`status-badge-${status}`}
      className={`inline-flex items-center gap-1.5 border ${s} px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider rounded-sm ${className}`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current" />
      {label}
    </span>
  );
}
