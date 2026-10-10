import React from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useI18n } from "@/lib/i18n";

function BarTooltip({ active, payload }) {
  const { t } = useI18n();
  if (!active || !payload || !payload.length) return null;
  const point = payload[0].payload;
  return (
    <div className="rounded-xl border border-border bg-card px-3 py-2 text-[11.5px] shadow-sm">
      <p className="font-medium text-foreground">{point.label}</p>
      <p className="mt-1 text-muted-foreground num">
        {point.value}
        {point.count
          ? ` · ${point.count === 1 ? t("common.record", { count: point.count }) : t("common.records", { count: point.count })}`
          : ""}
      </p>
    </div>
  );
}

/** Small bar chart used by the guide: height is the mean of reported values. */
export default function MiniBar({ points = [], yLabel, height = 240, color = "hsl(var(--chart-2))" }) {
  return (
    <div style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={points} margin={{ top: 8, right: 14, bottom: 16, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }}
            axisLine={false}
            tickLine={false}
            interval={0}
            angle={-16}
            textAnchor="end"
            height={50}
          />
          <YAxis tick={{ fontSize: 10.5, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} width={44} />
          <Tooltip content={<BarTooltip />} />
          <Bar dataKey="value" name={yLabel} fill={color} radius={[4, 4, 0, 0]} maxBarSize={46} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}