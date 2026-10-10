import React from "react";

/** One figure on the admin dashboard: a label, a large number and a short breakdown. */
export default function StatCard({ icon: Icon, label, value, hint }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-4">
      <div className="flex items-center gap-2 text-muted-foreground">
        {Icon && <Icon className="h-3.5 w-3.5 shrink-0" />}
        <span className="text-[10.5px] uppercase tracking-wider">{label}</span>
      </div>
      <p className="mt-2 font-display text-2xl tracking-tight num">{value}</p>
      {hint && <p className="mt-1 text-[11.5px] leading-relaxed text-muted-foreground">{hint}</p>}
    </div>
  );
}