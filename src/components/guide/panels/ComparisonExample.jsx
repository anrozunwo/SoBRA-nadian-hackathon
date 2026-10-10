import React from "react";
import ExampleFrame from "@/components/guide/ExampleFrame";
import { useI18n } from "@/lib/i18n";

function Cell({ value, suffix = "" }) {
  if (value === null || value === undefined || value === "") {
    return <span className="text-muted-foreground/60">—</span>;
  }
  return (
    <span className="num">
      {value}
      {suffix}
    </span>
  );
}

export default function ComparisonExample({ example, title }) {
  const { t } = useI18n();

  return (
    <ExampleFrame title={title}>
      <div className="overflow-x-auto rounded-xl border border-border bg-card">
        <table className="w-full min-w-[720px] border-collapse text-[12px]">
          <thead>
            <tr className="border-b border-border text-left text-[10.5px] uppercase tracking-wider text-muted-foreground">
              <th className="px-3 py-2.5 font-medium">{t("table.col.material")}</th>
              <th className="px-3 py-2.5 font-medium">{t("table.col.synthesisTemperature")}</th>
              <th className="px-3 py-2.5 font-medium">{t("table.col.electrolyte")}</th>
              <th className="px-3 py-2.5 font-medium">{t("table.col.capacity")}</th>
              <th className="px-3 py-2.5 font-medium">{t("table.col.ice")}</th>
              <th className="px-3 py-2.5 font-medium">{t("table.col.retention")}</th>
              <th className="px-3 py-2.5 font-medium">{t("table.col.cycles")}</th>
              <th className="px-3 py-2.5 font-medium">{t("table.col.source")}</th>
            </tr>
          </thead>
          <tbody>
            {example.rows.map((row) => (
              <tr key={row.material} className="border-b border-border/70 last:border-b-0">
                <td className="px-3 py-2.5 text-foreground">{row.material}</td>
                <td className="px-3 py-2.5"><Cell value={row.synthesis} /></td>
                <td className="px-3 py-2.5 text-muted-foreground">{row.electrolyte || <span>—</span>}</td>
                <td className="px-3 py-2.5"><Cell value={row.capacity} /></td>
                <td className="px-3 py-2.5"><Cell value={row.ice} /></td>
                <td className="px-3 py-2.5"><Cell value={row.retention} /></td>
                <td className="px-3 py-2.5"><Cell value={row.cycles} /></td>
                <td className="px-3 py-2.5 text-muted-foreground num">{row.source}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-[11.5px] leading-relaxed text-muted-foreground">{t("table.footnote")}</p>
    </ExampleFrame>
  );
}