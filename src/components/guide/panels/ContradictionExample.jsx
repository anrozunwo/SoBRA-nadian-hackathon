import React from "react";
import { Scale } from "lucide-react";
import { ConfidenceTag } from "@/components/LabelBadge";
import ExampleFrame from "@/components/guide/ExampleFrame";
import { useI18n } from "@/lib/i18n";

export default function ContradictionExample({ example, title }) {
  const { t } = useI18n();

  return (
    <ExampleFrame title={title}>
      <ul className="space-y-3">
        {example.items.map((item) => (
          <li key={item.statement} className="rounded-xl border border-border bg-card p-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-inference/30 bg-inference-soft px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-inference">
                <Scale className="h-3 w-3" />
                {t("contradictions.disagree")}
              </span>
              <ConfidenceTag confidence={item.confidence} />
            </div>
            <p className="mt-2.5 text-[13px] leading-relaxed text-foreground">{item.statement}</p>
            <ul className="mt-3.5 space-y-2">
              {item.sources.map((source) => (
                <li key={source.title} className="rounded-xl border border-border/80 bg-surface/50 p-3">
                  <p className="num text-[11px] text-muted-foreground">
                    {source.year} · {source.venue}
                  </p>
                  <p className="mt-1 text-[12.5px] leading-snug text-foreground">{source.title}</p>
                  <p className="mt-2 border-l-2 border-border pl-3 text-[11.5px] italic leading-relaxed text-muted-foreground">
                    {source.text}
                  </p>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </ExampleFrame>
  );
}