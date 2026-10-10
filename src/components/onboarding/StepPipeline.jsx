import React, { useState } from "react";
import { ArrowRight, Compass, FlaskConical, LineChart, Search } from "lucide-react";
import { useI18n } from "@/lib/i18n";

const GROUPS = [
  { key: "g1", icon: Compass },
  { key: "g2", icon: Search },
  { key: "g3", icon: FlaskConical },
  { key: "g4", icon: LineChart },
];

/** Step 2: the four stages a configured question goes through. */
export default function StepPipeline() {
  const { t } = useI18n();
  const [active, setActive] = useState("g1");
  const group = GROUPS.find((item) => item.key === active) || GROUPS[0];
  const DetailIcon = group.icon;

  return (
    <div>
      <h2 className="font-display text-2xl tracking-tight">{t("onboarding.pipeline.title")}</h2>
      <p className="mt-3 text-[13.5px] leading-relaxed text-muted-foreground">{t("onboarding.pipeline.body")}</p>

      <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:items-stretch">
        {GROUPS.map((item, index) => {
          const Icon = item.icon;
          const selected = item.key === active;
          return (
            <div key={item.key} className="flex flex-1 items-center gap-2">
              <button
                type="button"
                onClick={() => setActive(item.key)}
                aria-pressed={selected}
                className={`flex flex-1 flex-col items-start gap-2 rounded-2xl border p-4 text-left transition-colors ${
                  selected ? "border-primary/40 bg-primary/5" : "border-border bg-card hover:border-primary/25"
                }`}
              >
                <span className="flex items-center gap-2">
                  <span
                    className={`num flex h-5 w-5 items-center justify-center rounded-full text-[10.5px] font-semibold ${
                      selected ? "bg-primary text-primary-foreground" : "bg-surface text-muted-foreground"
                    }`}
                  >
                    {index + 1}
                  </span>
                  <Icon className={`h-4 w-4 ${selected ? "text-primary" : "text-muted-foreground"}`} />
                </span>
                <span className={`text-[13.5px] ${selected ? "font-medium text-foreground" : "text-foreground/85"}`}>
                  {t(`onboarding.pipeline.${item.key}.title`)}
                </span>
              </button>
              {index < GROUPS.length - 1 && (
                <ArrowRight className="hidden h-4 w-4 shrink-0 text-muted-foreground/50 sm:block" />
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-4 rounded-2xl border border-border bg-card p-5">
        <h3 className="flex items-center gap-2 text-[14px] font-medium tracking-tight">
          <DetailIcon className="h-4 w-4 text-primary" />
          {t(`onboarding.pipeline.${active}.title`)}
        </h3>
        <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
          {t(`onboarding.pipeline.${active}.body`)}
        </p>
      </div>

      <p className="mt-4 rounded-2xl bg-surface/60 p-3.5 text-[12.5px] leading-relaxed text-muted-foreground">
        {t("onboarding.pipeline.note")}
      </p>
    </div>
  );
}