import React, { useState } from "react";
import { AlertTriangle } from "lucide-react";
import LabelBadge, { ConfidenceTag } from "@/components/LabelBadge";
import { LABEL_ORDER, LABEL_STYLES, CONFIDENCE_CLASS } from "@/lib/researchConfig";
import { useGuide } from "@/lib/guideContent";
import { useI18n } from "@/lib/i18n";

/** Teaches the three evidence labels by showing where each one is produced. */
export default function LabelExplorer() {
  const { t, c } = useI18n();
  const guide = useGuide();
  const [active, setActive] = useState(LABEL_ORDER[0]);

  const card = guide.labels.cards[active];
  const style = LABEL_STYLES[active];

  return (
    <div className="space-y-4">
      <p className="text-[12.5px] text-muted-foreground">{guide.labels.tryIt}</p>

      <div className="grid gap-3 sm:grid-cols-3">
        {LABEL_ORDER.map((key) => {
          const entry = guide.labels.cards[key];
          const selected = key === active;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setActive(key)}
              aria-pressed={selected}
              className={`rounded-2xl border p-4 text-left transition-colors ${
                selected ? "border-primary/40 bg-surface" : "border-border bg-card hover:border-primary/25"
              }`}
            >
              <LabelBadge label={key} />
              <p className="mt-2.5 text-[12.5px] leading-relaxed text-muted-foreground">{entry.body}</p>
              <span className={`mt-3 block h-0.5 w-8 rounded-full ${style.dot}`} />
            </button>
          );
        })}
      </div>

      <div className="rounded-2xl border border-border bg-card p-5">
        <div className="flex flex-wrap items-center gap-2">
          <LabelBadge label={active} />
          <span className="text-[12px] text-muted-foreground">{card.when}</span>
        </div>
        <blockquote className={`mt-3.5 rounded-xl border px-4 py-3 text-[13px] leading-relaxed ${style.className}`}>
          {card.example}
        </blockquote>
        <p className="mt-3 text-[11.5px] uppercase tracking-[0.14em] text-muted-foreground">
          {t("onboarding.evidence.where")}: {card.where}
        </p>
      </div>

      <div className="rounded-2xl border border-border bg-surface/50 p-5">
        <h3 className="text-[13.5px] font-medium tracking-tight">{guide.labels.confidenceTitle}</h3>
        <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted-foreground">{guide.labels.confidenceBody}</p>
        <ul className="mt-3 space-y-2">
          {guide.labels.confidence.map((row) => (
            <li key={row.level} className="flex items-start gap-3 text-[12.5px] leading-relaxed">
              <span className={`w-16 shrink-0 font-medium ${CONFIDENCE_CLASS[row.level]}`}>
                {c.confidence[row.level]}
              </span>
              <span className="text-muted-foreground">{row.rule}</span>
            </li>
          ))}
        </ul>
        <div className="mt-4 flex items-start gap-2 rounded-xl border border-border bg-card p-3.5">
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
          <p className="text-[12.5px] leading-relaxed text-muted-foreground">
            <span className="font-medium text-foreground">{guide.labels.missingTitle}. </span>
            {guide.labels.missingBody}
          </p>
        </div>
      </div>
    </div>
  );
}