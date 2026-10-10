import React from "react";
import { LABEL_ORDER, LABEL_STYLES, CONFIDENCE_CLASS } from "@/lib/researchConfig";
import { useI18n } from "@/lib/i18n";

/** Evidence label chip. Fact, Inference and Hypothesis are visually distinct. */
export default function LabelBadge({ label, className = "" }) {
  const { t } = useI18n();
  const key = LABEL_STYLES[label] ? label : "INFERENCE";
  const style = LABEL_STYLES[key];
  return (
    <span
      title={t(`label.${key.toLowerCase()}.desc`)}
      className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${style.className} ${className}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
      {t(`label.${key.toLowerCase()}`)}
    </span>
  );
}

export function ConfidenceTag({ confidence }) {
  const { t, c } = useI18n();
  if (!confidence) return null;
  return (
    <span className={`text-[11px] font-medium ${CONFIDENCE_CLASS[confidence] || "text-muted-foreground"}`}>
      {t("label.confidence", { value: c.confidence[confidence] || confidence })}
    </span>
  );
}

export function LabelLegend({ className = "" }) {
  const { t } = useI18n();
  return (
    <div className={`flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] text-muted-foreground ${className}`}>
      {LABEL_ORDER.map((key) => (
        <span key={key} className="inline-flex items-center gap-1.5">
          <span className={`h-1.5 w-1.5 rounded-full ${LABEL_STYLES[key].dot}`} />
          <span className="font-semibold uppercase tracking-wider text-foreground/70">
            {t(`label.${key.toLowerCase()}`)}
          </span>
          <span>{t(`label.${key.toLowerCase()}.desc`)}</span>
        </span>
      ))}
    </div>
  );
}