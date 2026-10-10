import React, { useState } from "react";
import { useI18n } from "@/lib/i18n";

const TAB_IDS = [
  "summary", "literature", "comparison", "trends",
  "contradictions", "gaps", "opportunities", "evidence",
];

/** Step 5: a quick map of the eight report sections. */
export default function StepReport() {
  const { t } = useI18n();
  const [active, setActive] = useState("summary");

  return (
    <div>
      <h2 className="font-display text-2xl tracking-tight">{t("onboarding.report.title")}</h2>
      <p className="mt-3 text-[13.5px] leading-relaxed text-muted-foreground">{t("onboarding.report.body")}</p>

      <div className="mt-5 flex flex-wrap gap-2">
        {TAB_IDS.map((id) => (
          <button
            key={id}
            type="button"
            onClick={() => setActive(id)}
            aria-pressed={id === active}
            className={`rounded-full border px-3.5 py-2 text-[12.5px] transition-colors ${
              id === active
                ? "border-primary/30 bg-primary/10 font-medium text-primary"
                : "border-border bg-card text-muted-foreground hover:border-primary/25 hover:text-foreground"
            }`}
          >
            {t(`tab.${id}`)}
          </button>
        ))}
      </div>

      <div className="mt-4 rounded-2xl border border-border bg-card p-5">
        <h3 className="text-[15px] font-medium tracking-tight">{t(`tab.${active}`)}</h3>
        <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">{t(`onboarding.report.${active}`)}</p>
      </div>

      <p className="mt-4 rounded-2xl bg-surface/60 p-3.5 text-[12.5px] leading-relaxed text-muted-foreground">
        {t("onboarding.report.note")}
      </p>
    </div>
  );
}