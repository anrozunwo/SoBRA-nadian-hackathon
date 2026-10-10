import React from "react";
import { AlertTriangle } from "lucide-react";
import LabelBadge, { ConfidenceTag } from "@/components/LabelBadge";
import SourceList from "@/components/results/SourceList";
import { gapCategoryLabel } from "@/lib/researchConfig";
import { useI18n } from "@/lib/i18n";

export default function GapsPanel({ gaps = [], evidenceByInsight = {} }) {
  const { t, c } = useI18n();

  if (!gaps.length) {
    return (
      <div className="rounded-2xl border border-dashed border-border bg-surface/40 p-5 text-[13px] leading-relaxed text-muted-foreground">
        {t("gaps.empty")}
      </div>
    );
  }

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {gaps.map((gap) => (
        <article key={gap.id} className="flex flex-col rounded-2xl border border-border p-5">
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-hypothesis-soft px-2.5 py-1 text-[10.5px] font-semibold uppercase tracking-wider text-hypothesis">
            <AlertTriangle className="h-3 w-3" />
            {gapCategoryLabel(gap.category, c) || t("gaps.fallback")}
          </span>
          <h3 className="mt-3 text-[14px] font-medium leading-snug tracking-tight">{gap.title}</h3>
          <p className="mt-2 flex-1 text-[12.5px] leading-relaxed text-muted-foreground">{gap.statement}</p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <LabelBadge label={gap.label} />
            <ConfidenceTag confidence={gap.confidence} />
          </div>
          <details className="mt-3">
            <summary className="cursor-pointer text-[12px] font-medium text-primary/90">
              {t("gaps.supporting", { count: (evidenceByInsight[gap.id] || []).length })}
            </summary>
            <SourceList evidence={evidenceByInsight[gap.id] || []} />
          </details>
        </article>
      ))}
    </div>
  );
}