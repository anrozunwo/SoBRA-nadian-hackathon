import React from "react";
import { Scale } from "lucide-react";
import LabelBadge, { ConfidenceTag } from "@/components/LabelBadge";
import SourceList from "@/components/results/SourceList";
import { useI18n } from "@/lib/i18n";

export default function Contradictions({ contradictions = [], evidenceByInsight = {} }) {
  const { t } = useI18n();

  if (!contradictions.length) {
    return (
      <div className="rounded-2xl border border-dashed border-border bg-surface/40 p-5 text-[13px] leading-relaxed text-muted-foreground">
        {t("contradictions.empty")}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {contradictions.map((item) => (
        <article key={item.id} className="rounded-2xl border border-border p-4 sm:p-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-2.5 py-1 text-[11px] font-medium text-foreground/80">
              <Scale className="h-3 w-3" />
              {t("contradictions.disagree")}
            </span>
            <LabelBadge label={item.label} />
            <ConfidenceTag confidence={item.confidence} />
          </div>
          <p className="mt-3 text-[14px] leading-relaxed text-foreground">{item.statement}</p>
          <SourceList evidence={evidenceByInsight[item.id] || []} />
        </article>
      ))}
    </div>
  );
}