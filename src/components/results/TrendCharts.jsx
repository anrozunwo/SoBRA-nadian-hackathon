import React from "react";
import {
  Bar, BarChart, CartesianGrid, ResponsiveContainer, Scatter, ScatterChart, Tooltip, XAxis, YAxis,
} from "recharts";
import LabelBadge, { ConfidenceTag } from "@/components/LabelBadge";
import SourceList from "@/components/results/SourceList";
import { useI18n } from "@/lib/i18n";

function PointTooltip({ active, payload }) {
  const { t } = useI18n();
  if (!active || !payload || !payload.length) return null;
  const point = payload[0].payload;
  return (
    <div className="rounded-xl border border-border bg-card px-3 py-2 text-[11.5px] shadow-sm">
      <p className="font-medium text-foreground">{point.label || point.label === 0 ? point.label : ""}</p>
      <p className="mt-1 text-muted-foreground num">
        {point.x !== undefined
          ? `${point.x} · ${point.y}`
          : `${point.value} (${point.count === 1 ? t("common.record", { count: point.count }) : t("common.records", { count: point.count })})`}
      </p>
    </div>
  );
}

export default function TrendCharts({ trends = [], evidenceByInsight = {}, onSelectPapers }) {
  const { t } = useI18n();

  // A clicked element arrives as the datum itself or wrapped in payload layers.
  const idsOf = (entry) => {
    if (!entry) return [];
    const layers = [entry, entry.payload, entry.payload && entry.payload.payload].filter(Boolean);
    for (const layer of layers) {
      if (Array.isArray(layer.paper_ids) && layer.paper_ids.length) return layer.paper_ids;
      if (layer.paper_id) return [layer.paper_id];
    }
    return [];
  };

  const openPoint = (entry) => {
    if (!onSelectPapers) return;
    const paperIds = idsOf(entry);
    if (paperIds.length) onSelectPapers(paperIds);
  };

  if (!trends.length) {
    return (
      <div className="rounded-2xl border border-dashed border-border bg-surface/40 p-5 text-[13px] leading-relaxed text-muted-foreground">
        {t("trends.empty")}
      </div>
    );
  }

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      {trends.map((trend) => {
        const details = trend.details || {};
        const points = details.points || [];
        const isScatter = details.chart === "scatter";
        return (
          <article key={trend.id} className="rounded-2xl border border-border p-5">
            <div className="flex flex-wrap items-center gap-2">
              <LabelBadge label={trend.label} />
              <ConfidenceTag confidence={trend.confidence} />
            </div>
            <h3 className="mt-3 text-[14px] font-medium leading-snug tracking-tight">{trend.title}</h3>
            <p className="mt-2 text-[12.5px] leading-relaxed text-muted-foreground">{trend.statement}</p>

            <div className={`mt-4 h-60 ${onSelectPapers ? "cursor-pointer" : ""}`}>
              <ResponsiveContainer width="100%" height="100%">
                {isScatter ? (
                  <ScatterChart margin={{ top: 8, right: 12, bottom: 6, left: -12 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis
                      type="number"
                      dataKey="x"
                      name={details.x_label}
                      tick={{ fontSize: 10.5, fill: "hsl(var(--muted-foreground))" }}
                      axisLine={false}
                      tickLine={false}
                      domain={["dataMin - 10", "dataMax + 10"]}
                    />
                    <YAxis
                      type="number"
                      dataKey="y"
                      name={details.y_label}
                      tick={{ fontSize: 10.5, fill: "hsl(var(--muted-foreground))" }}
                      axisLine={false}
                      tickLine={false}
                      width={54}
                    />
                    <Tooltip content={<PointTooltip />} />
                    <Scatter data={points} fill="hsl(var(--chart-1))" shape="circle" onClick={openPoint} />
                  </ScatterChart>
                ) : (
                  <BarChart data={points} margin={{ top: 8, right: 12, bottom: 6, left: -18 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                    <XAxis
                      dataKey="label"
                      tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }}
                      axisLine={false}
                      tickLine={false}
                      interval={0}
                      angle={-18}
                      textAnchor="end"
                      height={54}
                    />
                    <YAxis
                      tick={{ fontSize: 10.5, fill: "hsl(var(--muted-foreground))" }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip content={<PointTooltip />} />
                    <Bar dataKey="value" fill="hsl(var(--chart-2))" radius={[4, 4, 0, 0]} maxBarSize={40} onClick={openPoint} />
                  </BarChart>
                )}
              </ResponsiveContainer>
            </div>

            {onSelectPapers && (
              <p className="mt-2 text-[11.5px] text-muted-foreground">{t("trends.clickHint")}</p>
            )}

            <p className="mt-3 text-[11px] uppercase tracking-wider text-muted-foreground">
              x: {details.x_label} · y: {details.y_label} · n = {details.sample_size || points.length}
              {details.correlation !== null && details.correlation !== undefined ? ` · r = ${details.correlation}` : ""}
            </p>
            {details.note && <p className="mt-1.5 text-[11.5px] leading-relaxed text-muted-foreground">{details.note}</p>}

            <details className="mt-3">
              <summary className="cursor-pointer text-[12px] font-medium text-primary/90">
                {t("trends.sources", { count: (evidenceByInsight[trend.id] || []).length })}
              </summary>
              <SourceList evidence={evidenceByInsight[trend.id] || []} />
            </details>
          </article>
        );
      })}
    </div>
  );
}