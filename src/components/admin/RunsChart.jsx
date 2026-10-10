import React from "react";
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis } from "recharts";
import { useI18n } from "@/lib/i18n";

function DayTooltip({ active, payload }) {
  const { t } = useI18n();
  if (!active || !payload || !payload.length) return null;
  const day = payload[0].payload;
  return (
    <div className="rounded-xl border border-border bg-card px-3 py-2 text-[11.5px] shadow-sm">
      <p className="text-muted-foreground num">{day.day}</p>
      <p className="mt-0.5 text-foreground num">{t("admin.activity.tooltip", { count: payload[0].value })}</p>
    </div>
  );
}

/** Daily research runs over the last two weeks. */
export default function RunsChart({ days = [] }) {
  if (!days.length) return null;
  return (
    <div className="h-44">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={days} margin={{ top: 6, right: 6, bottom: 0, left: 6 }}>
          <XAxis
            dataKey="short"
            tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }}
            axisLine={false}
            tickLine={false}
            interval={0}
          />
          <Tooltip content={<DayTooltip />} cursor={{ fill: "hsl(var(--surface))" }} />
          <Bar dataKey="count" fill="hsl(var(--chart-2))" radius={[4, 4, 0, 0]} maxBarSize={26} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}