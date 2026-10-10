import React from "react";
import { ArrowRight, ScrollText, ShieldCheck, Sparkles } from "lucide-react";
import { useGuide } from "@/lib/guideContent";

export default function StartSection() {
  const guide = useGuide();
  const { title, body, cards, flowTitle, flow, flowNote, honestyTitle, honestyBody } = guide.start;

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-3">
        {cards.map((card, index) => {
          const Icon = [Sparkles, ScrollText, ShieldCheck][index] || Sparkles;
          return (
            <article key={card.title} className="rounded-2xl border border-border bg-card p-4">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                <Icon className="h-4 w-4" />
              </span>
              <h3 className="mt-3 text-[13.5px] font-medium tracking-tight">{card.title}</h3>
              <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted-foreground">{card.body}</p>
            </article>
          );
        })}
      </div>

      <div className="rounded-2xl border border-border bg-surface/50 p-4 sm:p-5">
        <h3 className="text-[13.5px] font-medium tracking-tight">{flowTitle}</h3>
        <ol className="mt-4 grid gap-3 sm:grid-cols-3">
          {flow.map((step, index) => (
            <li key={step.title} className="relative rounded-2xl border border-border bg-card p-4">
              <span className="flex items-center gap-2">
                <span className="num flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10.5px] font-semibold text-primary-foreground">
                  {index + 1}
                </span>
                <span className="text-[13px] font-medium">{step.title}</span>
                {index < flow.length - 1 && (
                  <ArrowRight className="ml-auto hidden h-3.5 w-3.5 text-muted-foreground/60 sm:block" />
                )}
              </span>
              <p className="mt-2 text-[12.5px] leading-relaxed text-muted-foreground">{step.body}</p>
            </li>
          ))}
        </ol>
        <p className="mt-4 text-[12px] leading-relaxed text-muted-foreground">{flowNote}</p>
      </div>

      <div className="rounded-2xl border border-primary/25 bg-primary/5 p-4 sm:p-5">
        <h3 className="text-[13.5px] font-medium tracking-tight">{honestyTitle}</h3>
        <p className="mt-2 text-[12.5px] leading-relaxed text-muted-foreground">{honestyBody}</p>
      </div>
    </div>
  );
}