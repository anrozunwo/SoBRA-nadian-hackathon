import React from "react";
import { FileText } from "lucide-react";
import LabelBadge from "@/components/LabelBadge";
import SourceList from "@/components/results/SourceList";
import { useI18n } from "@/lib/i18n";

const KIND_KEYS = {
  finding: "evidence.kind.finding",
  trend: "evidence.kind.trend",
  contradiction: "evidence.kind.contradiction",
  gap: "evidence.kind.gap",
  opportunity: "evidence.kind.opportunity",
};

const METHOD_KEYS = [
  "evidence.method1",
  "evidence.method2",
  "evidence.method3",
  "evidence.method4",
  "evidence.method5",
];

/** Full traceability view: every claim in the report with the sources behind it. */
export default function EvidencePanel({ claims = [], evidenceByInsight = {}, project }) {
  const { t } = useI18n();
  const totalSources = claims.reduce((sum, claim) => sum + (evidenceByInsight[claim.id] || []).length, 0);

  return (
    <div className="space-y-4">
      <p className="text-[12.5px] leading-relaxed text-muted-foreground">
        {t("evidence.summary", { claims: claims.length, sources: totalSources })}
      </p>

      {claims.map((claim) => {
        const evidence = evidenceByInsight[claim.id] || [];
        return (
          <details key={claim.id} className="group rounded-2xl border border-border p-4 open:bg-surface/40">
            <summary className="flex cursor-pointer items-start gap-3">
              <FileText className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
              <span className="flex-1">
                <span className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-surface px-2 py-0.5 text-[10.5px] uppercase tracking-wider text-muted-foreground">
                    {KIND_KEYS[claim.kind] ? t(KIND_KEYS[claim.kind]) : claim.kind}
                  </span>
                  <LabelBadge label={claim.label} />
                  <span className="text-[11px] text-muted-foreground num">
                    {evidence.length === 1
                      ? t("common.source", { count: evidence.length })
                      : t("common.sources", { count: evidence.length })}
                  </span>
                </span>
                <span className="mt-2 block text-[13px] leading-relaxed text-foreground/90">
                  {claim.title && claim.kind !== "finding" ? `${claim.title} — ` : ""}
                  {claim.statement}
                </span>
              </span>
            </summary>
            <SourceList evidence={evidence} />
          </details>
        );
      })}

      <div className="rounded-2xl border border-border bg-surface/50 p-5">
        <p className="text-[11px] uppercase tracking-[0.16em] text-muted-foreground">{t("evidence.method")}</p>
        <ul className="mt-3 space-y-2 text-[12.5px] leading-relaxed text-muted-foreground">
          {METHOD_KEYS.map((key) => (
            <li key={key}>{t(key)}</li>
          ))}
        </ul>

        {project && (project.warnings || []).length > 0 && (
          <div className="mt-4 border-t border-border pt-4">
            <p className="text-[11px] uppercase tracking-[0.16em] text-muted-foreground">{t("evidence.runNotes")}</p>
            <ul className="mt-2 space-y-1.5 text-[12px] leading-relaxed text-muted-foreground">
              {project.warnings.map((warning) => (
                <li key={warning}>{warning}</li>
              ))}
            </ul>
          </div>
        )}

        {project && (project.provider_notes || []).length > 0 && (
          <div className="mt-4 border-t border-border pt-4">
            <p className="text-[11px] uppercase tracking-[0.16em] text-muted-foreground">{t("evidence.providers")}</p>
            <ul className="mt-2 space-y-1.5 text-[12px] leading-relaxed text-muted-foreground">
              {project.provider_notes.slice(0, 6).map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}