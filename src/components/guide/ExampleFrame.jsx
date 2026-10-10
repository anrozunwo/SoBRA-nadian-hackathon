import React from "react";
import { useGuide } from "@/lib/guideContent";

/** Wraps every hand-made example so it can never be mistaken for a real result. */
export default function ExampleFrame({ label, title, children, className = "" }) {
  const guide = useGuide();
  return (
    <figure className={`rounded-2xl border border-border bg-surface/40 p-4 ${className}`}>
      <figcaption className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
        <span className="rounded-full border border-border bg-card px-2 py-0.5 text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
          {label || guide.report.exampleLabel}
        </span>
        {title && <span className="text-[12px] font-medium text-foreground/80">{title}</span>}
      </figcaption>
      <div className="mt-3.5">{children}</div>
      <p className="mt-3.5 border-t border-border/70 pt-2.5 text-[10.5px] leading-relaxed text-muted-foreground">
        {guide.exampleNote}
      </p>
    </figure>
  );
}