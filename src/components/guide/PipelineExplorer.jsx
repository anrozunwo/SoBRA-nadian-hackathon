import React, { useState } from "react";
import {
  Check, Compass, FlaskConical, GitMerge, Lightbulb, LineChart, ListChecks, Search, Telescope,
} from "lucide-react";
import { useGuide } from "@/lib/guideContent";
import { useI18n } from "@/lib/i18n";

const ICONS = [Compass, ListChecks, Search, GitMerge, FlaskConical, LineChart, Telescope, Lightbulb];
const STAGE_KEYS = ["scope", "queries", "literature", "dedup", "extract", "analyze", "gaps", "hypotheses"];

/** Click through the eight pipeline stages: what happens, what you get. */
export default function PipelineExplorer() {
  const { t } = useI18n();
  const guide = useGuide();
  const [selected, setSelected] = useState(0);

  const stage = guide.how.stages[selected];
  const StageIcon = ICONS[selected];

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      <ol className="space-y-1.5">
        {guide.how.stages.map((item, index) => {
          const Icon = ICONS[index];
          const active = index === selected;
          return (
            <li key={STAGE_KEYS[index]}>
              <button
                type="button"
                onClick={() => setSelected(index)}
                aria-pressed={active}
                className={`flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition-colors ${
                  active
                    ? "border-primary/40 bg-primary/5"
                    : "border-border bg-card hover:border-primary/25"
                }`}
              >
                <span
                  className={`num flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-[11px] font-semibold ${
                    active ? "bg-primary text-primary-foreground" : "bg-surface text-muted-foreground"
                  }`}
                >
                  {index + 1}
                </span>
                <Icon className={`h-4 w-4 shrink-0 ${active ? "text-primary" : "text-muted-foreground"}`} />
                <span className={`min-w-0 truncate text-[13px] ${active ? "font-medium text-foreground" : "text-foreground/85"}`}>
                  {t(`stage.${STAGE_KEYS[index]}`)}
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      <div className="h-fit rounded-2xl border border-border bg-card p-5 lg:sticky lg:top-10">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-accent-foreground">
            <StageIcon className="h-4 w-4" />
          </span>
          <span className="num text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
            {selected + 1} / {guide.how.stages.length}
          </span>
        </div>
        <h3 className="mt-3 text-[15px] font-medium tracking-tight">{t(`stage.${STAGE_KEYS[selected]}`)}</h3>
        <p className="mt-2 text-[12.5px] leading-relaxed text-muted-foreground">{stage.what}</p>
        <p className="mt-3 border-l-2 border-border pl-3 text-[12px] italic leading-relaxed text-muted-foreground">
          {stage.meta}
        </p>
        <p className="mt-4 text-[10.5px] uppercase tracking-[0.14em] text-muted-foreground">{guide.how.getLabel}</p>
        <ul className="mt-2 flex flex-wrap gap-2">
          {stage.get.map((item) => (
            <li
              key={item}
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface/60 px-2.5 py-1 text-[11.5px] text-foreground/80"
            >
              <Check className="h-3 w-3 text-primary" strokeWidth={2.5} />
              {item}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}