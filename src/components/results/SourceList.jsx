import React from "react";
import { ExternalLink } from "lucide-react";
import { useI18n } from "@/lib/i18n";

/** Source attribution for a single claim: paper, authors, year, DOI and the
 *  evidence text it was drawn from. */
export default function SourceList({ evidence = [], className = "" }) {
  const { t } = useI18n();

  if (!evidence.length) {
    return (
      <p className={`mt-3 text-[12px] text-muted-foreground ${className}`}>{t("source.empty")}</p>
    );
  }

  return (
    <ul className={`mt-4 space-y-2.5 ${className}`}>
      {evidence.map((item) => (
        <li key={item.id} className="rounded-xl border border-border/80 bg-surface/50 p-3.5">
          <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
            <span className="font-semibold text-foreground/75 num">{item.year || "n.d."}</span>
            {item.venue && <span className="truncate">{item.venue}</span>}
            {item.doi && (
              <a
                href={`https://doi.org/${item.doi}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 rounded-full border border-border bg-card px-2 py-0.5 font-medium text-foreground/70 transition-colors hover:border-primary/40 hover:text-primary"
              >
                {item.doi}
                <ExternalLink className="h-2.5 w-2.5" />
              </a>
            )}
          </div>
          <p className="mt-2 text-[12.5px] leading-snug text-foreground">{item.paper_title}</p>
          {item.authors && <p className="mt-1 text-[11.5px] text-muted-foreground">{item.authors}</p>}
          {item.evidence_text && (
            <p className="mt-2.5 border-l-2 border-border pl-3 text-[12px] italic leading-relaxed text-muted-foreground">
              {item.evidence_text}
            </p>
          )}
          <p className="mt-2 text-[10.5px] uppercase tracking-wider text-muted-foreground/80">
            {item.section
              ? t("source.noFullText", { section: item.section })
              : t("source.notAvailable")}
          </p>
        </li>
      ))}
    </ul>
  );
}