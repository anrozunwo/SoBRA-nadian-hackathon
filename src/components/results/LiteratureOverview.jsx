import React, { useMemo } from "react";
import {
  Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { useI18n } from "@/lib/i18n";

const PLACEHOLDER = new Set(["", "null", "none", "n/a", "na", "not reported", "unknown", "unspecified", "-", "—"]);

function countBy(items, pick) {
  const counts = new Map();
  for (const item of items) {
    const key = String(pick(item) || "").trim();
    if (!key || PLACEHOLDER.has(key.toLowerCase())) continue;
    counts.set(key, (counts.get(key) || 0) + 1);
  }
  return Array.from(counts.entries())
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count);
}

function Stat({ value, label, hint }) {
  return (
    <div className="rounded-2xl border border-border bg-surface/50 p-4">
      <p className="font-display text-2xl leading-none tracking-tight num">{value}</p>
      <p className="mt-2 text-[12px] font-medium text-foreground/85">{label}</p>
      {hint && <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">{hint}</p>}
    </div>
  );
}

export default function LiteratureOverview({ papers = [], experiments = [] }) {
  const { t, c } = useI18n();

  const timeline = useMemo(() => {
    const counts = countBy(papers, (paper) => paper.year).map((entry) => ({
      year: String(entry.label),
      count: entry.count,
    }));
    return counts.sort((a, b) => Number(a.year) - Number(b.year));
  }, [papers]);

  const materials = useMemo(
    () => countBy(experiments.filter((e) => e.data_reported), (e) => e.material).slice(0, 6),
    [experiments]
  );
  const electrolytes = useMemo(
    () => countBy(experiments.filter((e) => e.data_reported), (e) => e.electrolyte).slice(0, 5),
    [experiments]
  );
  const conditions = useMemo(() => {
    const temperatures = experiments.filter((e) => e.temperature !== null && e.temperature !== undefined).length;
    const carbonisation = experiments.filter((e) => e.synthesis_temperature !== null && e.synthesis_temperature !== undefined).length;
    const voltages = experiments.filter((e) => e.voltage_range).length;
    const cycles = experiments.filter((e) => e.cycle_count !== null && e.cycle_count !== undefined).length;
    return { temperatures, carbonisation, voltages, cycles };
  }, [experiments]);

  const openAccess = papers.filter((paper) => paper.open_access).length;
  const providers = useMemo(() => {
    const counts = new Map();
    for (const paper of papers) {
      for (const provider of paper.providers || []) counts.set(provider, (counts.get(provider) || 0) + 1);
    }
    return Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);
  }, [papers]);

  const years = papers.map((paper) => paper.year).filter(Boolean);
  const span = years.length ? `${Math.min(...years)}–${Math.max(...years)}` : "n/a";
  const withData = experiments.filter((experiment) => experiment.data_reported).length;

  return (
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Stat value={papers.length} label={t("lit.papers")} hint={t("lit.papersHint", { span })} />
        <Stat
          value={withData}
          label={t("lit.records")}
          hint={t("lit.recordsHint", { total: experiments.length })}
        />
        <Stat
          value={`${papers.length ? Math.round((openAccess / papers.length) * 100) : 0}%`}
          label={t("lit.openAccess")}
          hint={t("lit.openAccessHint")}
        />
        <Stat
          value={timeline.length}
          label={t("lit.years")}
          hint={t("lit.yearsHint")}
        />
      </div>

      {timeline.length > 1 && (
        <div className="rounded-2xl border border-border p-5">
          <p className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">{t("lit.timeline")}</p>
          <div className="mt-4 h-52">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={timeline} margin={{ top: 4, right: 8, bottom: 4, left: -18 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                <XAxis dataKey="year" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    borderRadius: 12,
                    border: "1px solid hsl(var(--border))",
                    fontSize: 12,
                    background: "hsl(var(--card))",
                  }}
                  formatter={(value) => [t("lit.papersTooltip", { count: value }), t("lit.timelineTooltip")]}
                />
                <Bar dataKey="count" fill="hsl(var(--chart-1))" radius={[4, 4, 0, 0]} maxBarSize={38} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-border p-5">
          <p className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">{t("lit.materials")}</p>
          {materials.length ? (
            <ul className="mt-4 space-y-2.5">
              {materials.map((entry) => (
                <li key={entry.label} className="flex items-center justify-between gap-4 text-[13px]">
                  <span className="truncate text-foreground/85">{entry.label}</span>
                  <span className="shrink-0 text-muted-foreground num">
                    {entry.count === 1 ? t("common.record", { count: entry.count }) : t("common.records", { count: entry.count })}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-[12.5px] text-muted-foreground">{t("lit.materialsEmpty")}</p>
          )}
        </div>

        <div className="rounded-2xl border border-border p-5">
          <p className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">{t("lit.conditions")}</p>
          {electrolytes.length ? (
            <ul className="mt-4 space-y-2.5">
              {electrolytes.map((entry) => (
                <li key={entry.label} className="flex items-center justify-between gap-4 text-[13px]">
                  <span className="truncate text-foreground/85">{entry.label}</span>
                  <span className="shrink-0 text-muted-foreground num">{entry.count}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-[12.5px] text-muted-foreground">{t("lit.conditionsEmpty")}</p>
          )}
          <dl className="mt-5 grid grid-cols-2 gap-3 border-t border-border pt-4 text-[12px]">
            <div>
              <dt className="text-muted-foreground">{t("lit.carbonisation")}</dt>
              <dd className="mt-0.5 text-foreground/85 num">{t("common.records", { count: conditions.carbonisation })}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">{t("lit.testTemperature")}</dt>
              <dd className="mt-0.5 text-foreground/85 num">{t("common.records", { count: conditions.temperatures })}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">{t("lit.voltage")}</dt>
              <dd className="mt-0.5 text-foreground/85 num">{t("common.records", { count: conditions.voltages })}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">{t("lit.cycles")}</dt>
              <dd className="mt-0.5 text-foreground/85 num">{t("common.records", { count: conditions.cycles })}</dd>
            </div>
          </dl>
        </div>
      </div>

      {providers.length > 0 && (
        <p className="text-[12px] text-muted-foreground">
          {t("lit.sourcesUsed", {
            list: providers.map(([id, count]) => `${c.providers[id] || id} (${count})`).join(" · "),
          })}
        </p>
      )}
    </div>
  );
}