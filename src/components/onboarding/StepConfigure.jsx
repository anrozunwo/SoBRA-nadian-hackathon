import React from "react";
import { CalendarRange, Gauge, Layers } from "lucide-react";
import {
  EXAMPLE_QUESTIONS, RESEARCH_AREAS, areaById, areaSummary, areaTitle, depthMeta, exampleMeta,
} from "@/lib/researchConfig";
import { useI18n } from "@/lib/i18n";

/** Step 4: pick a starting area (and optionally an example question) for the first run. */
export default function StepConfigure({ areaId, onAreaChange, exampleId, onExampleChange }) {
  const { t, c } = useI18n();
  const area = areaById(areaId);
  const AreaIcon = area.icon;
  const examples = EXAMPLE_QUESTIONS.filter((item) => item.research_area === areaId).map((item) => exampleMeta(item, c));
  const scope = depthMeta("standard", t).papers;

  return (
    <div>
      <h2 className="font-display text-2xl tracking-tight">{t("onboarding.configure.title")}</h2>
      <p className="mt-3 text-[13.5px] leading-relaxed text-muted-foreground">{t("onboarding.configure.body")}</p>

      <div className="mt-5 flex flex-wrap gap-2">
        {RESEARCH_AREAS.map((item) => {
          const Icon = item.icon;
          const selected = item.id === areaId;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onAreaChange(item.id)}
              aria-pressed={selected}
              className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-[12.5px] transition-colors ${
                selected
                  ? "border-primary/30 bg-primary/10 font-medium text-primary"
                  : "border-border bg-card text-muted-foreground hover:border-primary/25 hover:text-foreground"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {areaTitle(item.id, c)}
            </button>
          );
        })}
      </div>

      <div className="mt-4 rounded-2xl border border-border bg-card p-5">
        <div className="flex items-start gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground">
            <AreaIcon className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[10.5px] uppercase tracking-[0.14em] text-muted-foreground">
              {t("onboarding.configure.preview")}
            </p>
            <h3 className="mt-1 text-[15px] font-medium tracking-tight">{areaTitle(areaId, c)}</h3>
            <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted-foreground">{areaSummary(areaId, c)}</p>
          </div>
        </div>

        <dl className="mt-4 grid gap-4 sm:grid-cols-3">
          <div>
            <dt className="flex items-center gap-1.5 text-[10.5px] uppercase tracking-[0.14em] text-muted-foreground">
              <Layers className="h-3 w-3" />
              {t("onboarding.configure.subtopics")}
            </dt>
            <dd className="mt-2 flex flex-wrap gap-1.5">
              {area.subtopics.map((id) => (
                <span key={id} className="rounded-full bg-surface px-2.5 py-0.5 text-[11.5px] text-foreground/80">
                  {c.subtopics[id] || id}
                </span>
              ))}
            </dd>
          </div>
          <div>
            <dt className="flex items-center gap-1.5 text-[10.5px] uppercase tracking-[0.14em] text-muted-foreground">
              <Gauge className="h-3 w-3" />
              {t("onboarding.configure.metrics")}
            </dt>
            <dd className="mt-2 flex flex-wrap gap-1.5">
              {area.defaultMetrics.map((id) => (
                <span key={id} className="rounded-full bg-surface px-2.5 py-0.5 text-[11.5px] text-foreground/80">
                  {c.metrics[id] || id}
                </span>
              ))}
            </dd>
          </div>
          <div>
            <dt className="flex items-center gap-1.5 text-[10.5px] uppercase tracking-[0.14em] text-muted-foreground">
              <CalendarRange className="h-3 w-3" />
              {t("onboarding.configure.scope")}
            </dt>
            <dd className="num mt-2 text-[13px] text-foreground">{scope}</dd>
          </div>
        </dl>

        <div className="mt-4 border-t border-border pt-4">
          <p className="text-[10.5px] uppercase tracking-[0.14em] text-muted-foreground">
            {t("onboarding.configure.example")}
          </p>
          {examples.length ? (
            <div className="mt-2.5 flex flex-wrap gap-2">
              {examples.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onExampleChange(exampleId === item.id ? "" : item.id)}
                  aria-pressed={exampleId === item.id}
                  className={`max-w-full rounded-full border px-3 py-1.5 text-left text-[12px] transition-colors ${
                    exampleId === item.id
                      ? "border-primary/30 bg-primary/10 font-medium text-primary"
                      : "border-border bg-background text-muted-foreground hover:border-primary/25"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          ) : (
            <p className="mt-2.5 text-[12.5px] text-muted-foreground">{t("onboarding.configure.noExample")}</p>
          )}
        </div>

        <p className="mt-4 text-[11.5px] leading-relaxed text-muted-foreground">
          {t("onboarding.configure.note")}
        </p>
      </div>
    </div>
  );
}