import React from "react";
import LabelBadge, { ConfidenceTag } from "@/components/LabelBadge";
import SourceList from "@/components/results/SourceList";
import { useI18n } from "@/lib/i18n";

export default function ExecutiveSummary({ findings = [], evidenceByInsight = {} }) {
  const { t } = useI18n();

  if (!findings.length) {
    return (
      <div className="rounded-2xl border border-dashed border-border bg-surface/40 p-5 text-[13px] leading-relaxed text-muted-foreground">
        {t("summary.empty")}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {findings.map((finding) => {
        const insufficient = finding.details && finding.details.insufficient;
        const sources = finding.source_count || 0;
        return (
          <article
            key={finding.id}
            className={`rounded-2xl border p-4 sm:p-5 ${
              insufficient ? "border-dashed border-border bg-surface/40" : "border-border"
            }`}
          >
            <div className="flex flex-wrap items-center gap-2">
              <LabelBadge label={finding.label} />
              <ConfidenceTag confidence={finding.confidence} />
              <span className="text-[11px] text-muted-foreground num">
                {sources === 1 ? t("common.source", { count: sources }) : t("common.sources", { count: sources })}
              </span>
            </div>
            <p className="mt-3 text-[14px] leading-relaxed text-foreground">{finding.statement}</p>
            <SourceList evidence={evidenceByInsight[finding.id] || []} />
          </article>
        );
      })}
    </div>
  );
}