import React, { useState } from "react";
import LabelBadge from "@/components/LabelBadge";
import { LABEL_ORDER, LABEL_STYLES } from "@/lib/researchConfig";
import { useI18n } from "@/lib/i18n";

/** Step 3: the three evidence labels and where each one shows up. */
export default function StepEvidence() {
  const { t } = useI18n();
  const [active, setActive] = useState(LABEL_ORDER[0]);
  const style = LABEL_STYLES[active];
  const key = active.toLowerCase();

  return (
    <div>
      <h2 className="font-display text-2xl tracking-tight">{t("onboarding.evidence.title")}</h2>
      <p className="mt-3 text-[13.5px] leading-relaxed text-muted-foreground">{t("onboarding.evidence.body")}</p>

      <div className="mt-5 grid gap-2.5 sm:grid-cols-3">
        {LABEL_ORDER.map((label) => {
          const selected = label === active;
          return (
            <button
              key={label}
              type="button"
              onClick={() => setActive(label)}
              aria-pressed={selected}
              className={`rounded-2xl border p-4 text-left transition-colors ${
                selected ? "border-primary/40 bg-surface" : "border-border bg-card hover:border-primary/25"
              }`}
            >
              <LabelBadge label={label} />
              <p className="mt-2.5 text-[12.5px] leading-relaxed text-muted-foreground">
                {t(`label.${label.toLowerCase()}.desc`)}
              </p>
            </button>
          );
        })}
      </div>

      <div className="mt-4 rounded-2xl border border-border bg-card p-5">
        <p className="text-[10.5px] uppercase tracking-[0.14em] text-muted-foreground">
          {t("onboarding.evidence.example")}
        </p>
        <blockquote className={`mt-2.5 rounded-xl border px-4 py-3 text-[13px] leading-relaxed ${style.className}`}>
          {t(`onboarding.evidence.${key}.example`)}
        </blockquote>
        <p className="mt-3 text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
          {t("onboarding.evidence.where")}: {t(`onboarding.evidence.${key}.where`)}
        </p>
      </div>

      <p className="mt-4 rounded-2xl bg-surface/60 p-3.5 text-[12.5px] leading-relaxed text-muted-foreground">
        {t("onboarding.evidence.note")}
      </p>
    </div>
  );
}