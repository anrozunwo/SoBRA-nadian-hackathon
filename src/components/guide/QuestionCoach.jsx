import React from "react";
import { ArrowRight, Check, X } from "lucide-react";
import { useGuide } from "@/lib/guideContent";

/** Weak vs sharp research questions, a checklist and a suggested workflow. */
export default function QuestionCoach() {
  const guide = useGuide();

  return (
    <div className="space-y-4">
      <div className="space-y-2.5">
        {guide.craft.pairs.map((pair) => (
          <div key={pair.weak} className="grid gap-2.5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
            <div className="rounded-2xl border border-border bg-card p-4">
              <p className="flex items-center gap-1.5 text-[10.5px] uppercase tracking-[0.14em] text-muted-foreground">
                <X className="h-3.5 w-3.5 text-destructive" />
                {guide.craft.weakLabel}
              </p>
              <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground line-through decoration-border">
                {pair.weak}
              </p>
            </div>
            <div className="rounded-2xl border border-primary/30 bg-primary/5 p-4">
              <p className="flex items-center gap-1.5 text-[10.5px] uppercase tracking-[0.14em] text-muted-foreground">
                <Check className="h-3.5 w-3.5 text-primary" strokeWidth={2.5} />
                {guide.craft.strongLabel}
              </p>
              <p className="mt-2 text-[13.5px] leading-relaxed text-foreground">{pair.strong}</p>
              <p className="mt-2.5 flex items-start gap-2 border-t border-primary/20 pt-2.5 text-[12px] leading-relaxed text-muted-foreground">
                <ArrowRight className="mt-0.5 h-3 w-3 shrink-0" />
                <span>
                  <span className="font-medium text-foreground/80">{guide.craft.whyLabel}: </span>
                  {pair.why}
                </span>
              </p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-3 lg:grid-cols-2">
        <div className="rounded-2xl border border-border bg-card p-4">
          <h3 className="text-[13.5px] font-medium tracking-tight">{guide.craft.checklistTitle}</h3>
          <ul className="mt-3 space-y-2">
            {guide.craft.checklist.map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-[12.5px] leading-relaxed text-muted-foreground">
                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" strokeWidth={2.5} />
                {item}
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-2xl border border-border bg-surface/50 p-4">
          <h3 className="text-[13.5px] font-medium tracking-tight">{guide.craft.workflowTitle}</h3>
          <ol className="mt-3 space-y-2.5">
            {guide.craft.workflow.map((step, index) => (
              <li key={step} className="flex items-start gap-2.5">
                <span className="num mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-card text-[10px] font-semibold text-muted-foreground">
                  {index + 1}
                </span>
                <span className="text-[12.5px] leading-relaxed text-muted-foreground">{step}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}