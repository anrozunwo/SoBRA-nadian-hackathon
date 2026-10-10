import React from "react";
import { Lightbulb } from "lucide-react";
import LabelBadge, { ConfidenceTag } from "@/components/LabelBadge";
import SourceList from "@/components/results/SourceList";
import { useI18n } from "@/lib/i18n";

function Field({ label, value }) {
  if (!value) return null;
  return (
    <div>
      <p className="text-[10.5px] uppercase tracking-[0.14em] text-muted-foreground">{label}</p>
      <p className="mt-1 text-[12.5px] leading-relaxed text-foreground/85">{value}</p>
    </div>
  );
}

export default function OpportunitiesPanel({ opportunities = [], evidenceByInsight = {} }) {
  const { t } = useI18n();

  if (!opportunities.length) {
    return (
      <div className="rounded-2xl border border-dashed border-border bg-surface/40 p-5 text-[13px] leading-relaxed text-muted-foreground">
        {t("opportunities.empty")}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <p className="rounded-2xl border border-hypothesis/25 bg-hypothesis-soft px-4 py-3 text-[12.5px] leading-relaxed text-hypothesis">
        {t("opportunities.note")}
      </p>
      {opportunities.map((item) => {
        const details = item.details || {};
        return (
          <article key={item.id} className="rounded-2xl border border-border p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-hypothesis-soft text-hypothesis">
                  <Lightbulb className="h-4 w-4" />
                </span>
                <h3 className="text-[15px] font-medium leading-snug tracking-tight">{item.title}</h3>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <LabelBadge label={item.label} />
                <ConfidenceTag confidence={item.confidence} />
              </div>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Field label={t("opportunities.why")} value={details.why_it_matters || item.statement} />
              <Field label={t("opportunities.evidence")} value={details.existing_evidence} />
              <Field label={t("opportunities.unknown")} value={details.what_is_unknown} />
              <Field label={t("opportunities.experiment")} value={details.suggested_experiment} />
            </div>

            <details className="mt-4">
              <summary className="cursor-pointer text-[12px] font-medium text-primary/90">
                {t("opportunities.supporting", { count: (evidenceByInsight[item.id] || []).length })}
              </summary>
              <SourceList evidence={evidenceByInsight[item.id] || []} />
            </details>
          </article>
        );
      })}
    </div>
  );
}