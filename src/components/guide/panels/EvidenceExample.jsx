import React from "react";
import { ExternalLink } from "lucide-react";
import LabelBadge, { ConfidenceTag } from "@/components/LabelBadge";
import ExampleFrame from "@/components/guide/ExampleFrame";
import { useI18n } from "@/lib/i18n";

export default function EvidenceExample({ example, title }) {
  const { t } = useI18n();
  const { claim, sources } = example;

  return (
    <ExampleFrame title={title}>
      <div className="rounded-xl border border-border bg-card p-4">
        <div className="flex flex-wrap items-center gap-2">
          <LabelBadge label={claim.label} />
          <ConfidenceTag confidence={claim.confidence} />
        </div>
        <p className="mt-2.5 text-[13px] leading-relaxed text-foreground">{claim.statement}</p>

        <details className="mt-3" open>
          <summary className="cursor-pointer text-[12px] font-medium text-primary/90">
            {t("trends.sources", { count: sources.length })}
          </summary>
          <ul className="mt-3 space-y-2.5">
            {sources.map((source) => (
              <li key={source.title} className="rounded-xl border border-border/80 bg-surface/50 p-3.5">
                <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
                  <span className="num font-semibold text-foreground/75">{source.year}</span>
                  <span>{source.venue}</span>
                  <a
                    href={`https://doi.org/${source.doi}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-full border border-border bg-card px-2 py-0.5 font-medium text-foreground/70"
                  >
                    {source.doi}
                    <ExternalLink className="h-2.5 w-2.5" />
                  </a>
                </div>
                <p className="mt-2 text-[12.5px] leading-snug text-foreground">{source.title}</p>
                <p className="mt-1 text-[11.5px] text-muted-foreground">{source.authors}</p>
                <p className="mt-2.5 border-l-2 border-border pl-3 text-[12px] italic leading-relaxed text-muted-foreground">
                  {source.text}
                </p>
                <p className="mt-2 text-[10.5px] uppercase tracking-wider text-muted-foreground/80">
                  {t("source.notAvailable")}
                </p>
              </li>
            ))}
          </ul>
        </details>
      </div>
    </ExampleFrame>
  );
}