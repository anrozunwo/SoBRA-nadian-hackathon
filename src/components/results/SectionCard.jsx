import React from "react";

export default function SectionCard({ id, eyebrow, title, description, action, children, className = "" }) {
  return (
    <section id={id} className={`scroll-mt-24 rounded-3xl border border-border bg-card p-5 sm:p-7 ${className}`}>
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          {eyebrow && <p className="text-[11px] uppercase tracking-[0.16em] text-muted-foreground">{eyebrow}</p>}
          <h2 className="mt-2 font-display text-xl tracking-tight">{title}</h2>
          {description && (
            <p className="mt-2 max-w-2xl text-[13px] leading-relaxed text-muted-foreground">{description}</p>
          )}
        </div>
        {action}
      </header>
      <div className="mt-6">{children}</div>
    </section>
  );
}