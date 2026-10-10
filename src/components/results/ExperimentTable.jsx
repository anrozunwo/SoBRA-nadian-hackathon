import React, { useMemo, useState } from "react";
import { ArrowUpDown, ExternalLink } from "lucide-react";
import { useI18n } from "@/lib/i18n";

const COLUMN_DEFS = [
  { key: "material", labelKey: "table.col.material", type: "text" },
  { key: "material_category", labelKey: "table.col.category", type: "text" },
  { key: "synthesis_temperature", labelKey: "table.col.synthesisTemperature", type: "number" },
  { key: "electrolyte", labelKey: "table.col.electrolyte", type: "text" },
  { key: "temperature", labelKey: "table.col.testTemperature", type: "number" },
  { key: "specific_capacity", labelKey: "table.col.capacity", type: "number" },
  { key: "initial_coulombic_efficiency", labelKey: "table.col.ice", type: "number" },
  { key: "cycle_retention", labelKey: "table.col.retention", type: "number" },
  { key: "cycle_count", labelKey: "table.col.cycles", type: "number" },
];

export default function ExperimentTable({ experiments = [], onSelectPaper }) {
  const { t } = useI18n();
  const [sort, setSort] = useState({ key: "initial_coulombic_efficiency", direction: "desc" });

  const rows = useMemo(() => experiments.filter((experiment) => experiment.data_reported), [experiments]);
  const skipped = experiments.length - rows.length;

  const sorted = useMemo(() => {
    const column = COLUMN_DEFS.find((item) => item.key === sort.key);
    const factor = sort.direction === "asc" ? 1 : -1;
    return [...rows].sort((a, b) => {
      const left = a[sort.key];
      const right = b[sort.key];
      if (column && column.type === "number") {
        if (left === null || left === undefined) return 1;
        if (right === null || right === undefined) return -1;
        return (left - right) * factor;
      }
      return String(left || "").localeCompare(String(right || "")) * factor;
    });
  }, [rows, sort]);

  const toggle = (key, type) => {
    setSort((current) =>
      current.key === key
        ? { key, direction: current.direction === "asc" ? "desc" : "asc" }
        : { key, direction: type === "number" ? "desc" : "asc" }
    );
  };

  if (!rows.length) {
    return (
      <div className="rounded-2xl border border-dashed border-border bg-surface/40 p-5 text-[13px] leading-relaxed text-muted-foreground">
        {t("table.empty")}
      </div>
    );
  }

  return (
    <div>
      <div className="overflow-x-auto rounded-2xl border border-border">
        <table className="w-full min-w-[900px] border-collapse text-left">
          <thead>
            <tr className="bg-surface/70">
              {COLUMN_DEFS.map((column) => (
                <th key={column.key} className="whitespace-nowrap px-3.5 py-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  <button
                    type="button"
                    onClick={() => toggle(column.key, column.type)}
                    className="inline-flex items-center gap-1.5 transition-colors hover:text-foreground"
                  >
                    {t(column.labelKey)}
                    <ArrowUpDown className={`h-3 w-3 ${sort.key === column.key ? "text-primary" : "opacity-40"}`} />
                  </button>
                </th>
              ))}
              <th className="px-3.5 py-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                {t("table.col.source")}
              </th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((experiment) => (
              <tr
                key={experiment.id}
                onClick={() => onSelectPaper && onSelectPaper(experiment.paper_id)}
                className={`border-t border-border/70 align-top transition-colors hover:bg-surface/40 ${
                  onSelectPaper ? "cursor-pointer" : ""
                }`}
              >
                {COLUMN_DEFS.map((column) => {
                  const value = experiment[column.key];
                  const empty = value === null || value === undefined || value === "";
                  return (
                    <td
                      key={column.key}
                      className={`px-3.5 py-3 text-[12.5px] leading-snug ${column.type === "number" ? "num text-right" : ""} ${
                        empty ? "text-muted-foreground/50" : "text-foreground/90"
                      }`}
                    >
                      {empty ? "—" : value}
                    </td>
                  );
                })}
                <td className="px-3.5 py-3 text-[12px]">
                  <button
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      if (onSelectPaper) onSelectPaper(experiment.paper_id);
                    }}
                    title={experiment.paper_title}
                    className="block max-w-[220px] truncate text-left text-foreground/80 transition-colors hover:text-primary"
                  >
                    {experiment.paper_title}
                  </button>
                  <span className="mt-1 flex items-center gap-2 text-[11px] text-muted-foreground num">
                    {experiment.paper_year || "n.d."}
                    {experiment.paper_doi && (
                      <a
                        href={`https://doi.org/${experiment.paper_doi}`}
                        target="_blank"
                        rel="noreferrer"
                        onClick={(event) => event.stopPropagation()}
                        className="inline-flex items-center gap-1 text-primary/80 hover:text-primary"
                      >
                        DOI
                        <ExternalLink className="h-2.5 w-2.5" />
                      </a>
                    )}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-[12px] leading-relaxed text-muted-foreground">
        {t("table.footnote")}{" "}
        {skipped > 0 ? `${t("table.skipped", { count: skipped, total: experiments.length })} ` : ""}
        {t("table.sortable")}
        {onSelectPaper ? ` ${t("table.rowHint")}` : ""}
      </p>
    </div>
  );
}