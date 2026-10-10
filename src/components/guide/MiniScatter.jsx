import React from "react";
import { CartesianGrid, ResponsiveContainer, Scatter, ScatterChart, Tooltip, XAxis, YAxis } from "recharts";

function DotTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null;
  const point = payload[0].payload;
  return (
    <div className="rounded-xl border border-border bg-card px-3 py-2 text-[11.5px] shadow-sm">
      {point.label && <p className="font-medium text-foreground">{point.label}</p>}
      <p className="mt-1 text-muted-foreground num">
        {point.x} · {point.y}
      </p>
    </div>
  );
}

/** Small scatter used by the guide: one dot per reported experiment. */
export default function MiniScatter({ points = [], xLabel, yLabel, height = 260 }) {
  return (
    <div style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <ScatterChart margin={{ top: 8, right: 14, bottom: 22, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
          <XAxis
            type="number"
            dataKey="x"
            name={xLabel}
            tick={{ fontSize: 10.5, fill: "hsl(var(--muted-foreground))" }}
            axisLine={false}
            tickLine={false}
            domain={["dataMin - 60", "dataMax + 60"]}
            label={{
              value: xLabel,
              position: "insideBottom",
              offset: -12,
              fontSize: 10.5,
              fill: "hsl(var(--muted-foreground))",
            }}
          />
          <YAxis
            type="number"
            dataKey="y"
            name={yLabel}
            tick={{ fontSize: 10.5, fill: "hsl(var(--muted-foreground))" }}
            axisLine={false}
            tickLine={false}
            width={58}
            label={{
              value: yLabel,
              angle: -90,
              position: "insideLeft",
              offset: 14,
              fontSize: 10.5,
              fill: "hsl(var(--muted-foreground))",
            }}
          />
          <Tooltip content={<DotTooltip />} />
          <Scatter data={points} fill="hsl(var(--chart-1))" shape="circle" />
        </ScatterChart>
      </ResponsiveContainer>
    </div>
  );
}