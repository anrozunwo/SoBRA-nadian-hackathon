import React from "react";
import { AlertTriangle, BarChart3, TrendingUp } from "lucide-react";
import MiniBar from "@/components/guide/MiniBar";
import MiniScatter from "@/components/guide/MiniScatter";
import { useGuide } from "@/lib/guideContent";

function ReadingPoints({ points, icon: Icon, title }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-4">
      <h3 className="flex items-center gap-2 text-[13.5px] font-medium tracking-tight">
        <Icon className="h-4 w-4 text-primary" />
        {title}
      </h3>
      <ol className="mt-3 space-y-2">
        {points.map((point, index) => (
          <li key={point} className="flex items-start gap-2.5">
            <span className="num mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-surface text-[10px] font-semibold text-muted-foreground">
              {index + 1}
            </span>
            <span className="text-[12.5px] leading-relaxed text-muted-foreground">{point}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** How to read the two chart types, with live plots of the guide's example data. */
export default function ChartAnatomy() {
  const guide = useGuide();
  const trend = guide.report.tabs.trends.example;

  return (
    <div className="space-y-4">
      <div className="grid gap-3 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <div className="rounded-2xl border border-border bg-card p-4">
          <h3 className="text-[13.5px] font-medium tracking-tight">{guide.charts.scatterExampleTitle}</h3>
          <div className="mt-3">
            <MiniScatter points={trend.points} xLabel={trend.xLabel} yLabel={trend.yLabel} />
          </div>
          <p className="num mt-2 text-[10.5px] uppercase tracking-[0.14em] text-muted-foreground">
            x: {trend.xLabel} · y: {trend.yLabel} · r = {trend.r} · n = {trend.points.length}
          </p>
        </div>
        <ReadingPoints points={guide.charts.scatterPoints} icon={TrendingUp} title={guide.charts.scatterTitle} />
      </div>

      <div className="grid gap-3 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <div className="rounded-2xl border border-border bg-card p-4">
          <h3 className="text-[13.5px] font-medium tracking-tight">{guide.charts.barExampleTitle}</h3>
          <div className="mt-3">
            <MiniBar points={guide.charts.barExample} />
          </div>
        </div>
        <ReadingPoints points={guide.charts.barPoints} icon={BarChart3} title={guide.charts.barTitle} />
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl border border-border bg-surface/50 p-4">
          <h3 className="text-[13.5px] font-medium tracking-tight">{guide.charts.emptyTitle}</h3>
          <p className="mt-2 text-[12.5px] leading-relaxed text-muted-foreground">{guide.charts.emptyBody}</p>
        </div>
        <div className="rounded-2xl border border-primary/25 bg-primary/5 p-4">
          <h3 className="flex items-center gap-2 text-[13.5px] font-medium tracking-tight">
            <AlertTriangle className="h-4 w-4 text-primary" />
            {guide.charts.causeTitle}
          </h3>
          <p className="mt-2 text-[12.5px] leading-relaxed text-muted-foreground">{guide.charts.causeBody}</p>
        </div>
      </div>
    </div>
  );
}