import React from "react";

export default function FormSection({ step, title, hint, children, action }) {
  return (
    <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          {step ? (
            <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-surface text-[11px] font-semibold text-muted-foreground num">
              {step}
            </span>
          ) : null}
          <div>
            <h2 className="text-[15px] font-semibold tracking-tight">{title}</h2>
            {hint && <p className="mt-1 max-w-2xl text-[12.5px] leading-relaxed text-muted-foreground">{hint}</p>}
          </div>
        </div>
        {action}
      </div>
      <div className="mt-5">{children}</div>
    </section>
  );
}