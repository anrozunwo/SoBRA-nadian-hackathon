import React from "react";
import { useI18n } from "@/lib/i18n";

/**
 * Every value recorded for one paper, exactly as the source reported it.
 * Fields the paper did not state are left out rather than shown as empty.
 */
const FIELDS = [
  ["material", "table.col.material"],
  ["material_category", "table.col.category"],
  ["precursor", "paper.field.precursor"],
  ["synthesis_method", "paper.field.method"],
  ["synthesis_temperature", "table.col.synthesisTemperature"],
  ["synthesis_duration", "paper.field.duration"],
  ["atmosphere", "paper.field.atmosphere"],
  ["electrolyte", "table.col.electrolyte"],
  ["electrolyte_concentration", "paper.field.concentration"],
  ["electrode_loading", "paper.field.loading"],
  ["current_density", "paper.field.currentDensity"],
  ["c_rate", "paper.field.cRate"],
  ["temperature", "table.col.testTemperature"],
  ["voltage_range", "paper.field.voltage"],
  ["specific_capacity", "table.col.capacity"],
  ["initial_coulombic_efficiency", "table.col.ice"],
  ["cycle_retention", "table.col.retention"],
  ["cycle_count", "table.col.cycles"],
];

export default function PaperValues({ experiment }) {
  const { t } = useI18n();
  const present = experiment
    ? FIELDS.filter(([key]) => {
        const value = experiment[key];
        return value !== null && value !== undefined && value !== "";
      })
    : [];

  if (!present.length) {
    return <p className="mt-3 text-[12px] text-muted-foreground">{t("paper.noValues")}</p>;
  }

  return (
    <div className="mt-3">
      <p className="text-[10.5px] uppercase tracking-[0.14em] text-muted-foreground">{t("paper.recordedValues")}</p>
      <dl className="mt-2 grid gap-x-5 gap-y-1.5 sm:grid-cols-2">
        {present.map(([key, labelKey]) => (
          <div key={key} className="flex items-baseline justify-between gap-3 border-b border-border/50 pb-1 text-[12.5px]">
            <dt className="text-muted-foreground">{t(labelKey)}</dt>
            <dd className="shrink-0 text-right text-foreground/90 num">{experiment[key]}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}