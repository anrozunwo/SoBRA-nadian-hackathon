import React from "react";
import { ExternalLink } from "lucide-react";
import LabelBadge, { ConfidenceTag } from "@/components/LabelBadge";
import PaperValues from "@/components/results/PaperValues";
import { useI18n } from "@/lib/i18n";

/** One paper: its metadata, every value recorded from it, and where it backs this report. */
export default function PaperCard({ paper, experiment, evidence = [], insightsById = {} }) {
  const { t } = useI18n();
  const link = paper.pdf_url || paper.url || (paper.doi ? `https://doi.org/${paper.doi}` : "");
  const byline = [paper.authors || paper.first_author, paper.venue, paper.year].filter(Boolean).join(" · ");

  return (
    <article className="rounded-2xl border border-border p-4">
      <h3 className="text-[14px] font-medium leading-snug tracking-tight">{paper.title}</h3>
      {byline && <p className="mt-1.5 text-[11.5px] leading-relaxed text-muted-foreground">{byline}</p>}
      <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted-foreground num">
        {paper.citations ? <span>{t("paper.citations", { count: paper.citations })}</span> : null}
        {paper.open_access ? <span className="text-primary/80">{t("lit.openAccess")}</span> : null}
        {link && (
          <a
            href={link}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-primary/80 hover:text-primary"
          >
            {paper.pdf_url ? t("paper.openPdf") : t("paper.openSource")}
            <ExternalLink className="h-2.5 w-2.5" />
          </a>
        )}
      </p>

      <PaperValues experiment={experiment} />

      <div className="mt-4 border-t border-border pt-3">
        <p className="text-[10.5px] uppercase tracking-[0.14em] text-muted-foreground">{t("paper.evidence")}</p>
        {evidence.length ? (
          <ul className="mt-2 space-y-3">
            {evidence.map((item) => {
              const insight = insightsById[item.insight_id];
              return (
                <li key={item.id} className="rounded-xl bg-surface/50 p-3">
                  <span className="flex flex-wrap items-center gap-2">
                    <LabelBadge label={item.label} />
                    <ConfidenceTag confidence={item.confidence} />
                  </span>
                  {insight && insight.statement && (
                    <p className="mt-2 text-[12.5px] leading-relaxed text-foreground/85">{insight.statement}</p>
                  )}
                  <p className="mt-2 border-l-2 border-border pl-2.5 text-[12px] italic leading-relaxed text-muted-foreground">
                    {item.evidence_text}
                  </p>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="mt-2 space-y-2">
            {experiment && experiment.source_evidence && (
              <p className="rounded-xl bg-surface/50 p-3 text-[12px] italic leading-relaxed text-muted-foreground">
                {experiment.source_evidence}
              </p>
            )}
            <p className="text-[12px] leading-relaxed text-muted-foreground">{t("paper.noEvidence")}</p>
          </div>
        )}
      </div>
    </article>
  );
}