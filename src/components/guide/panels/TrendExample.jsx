import React from "react";
import LabelBadge, { ConfidenceTag } from "@/components/LabelBadge";
import ExampleFrame from "@/components/guide/ExampleFrame";
import MiniScatter from "@/components/guide/MiniScatter";

export default function TrendExample({ example, title }) {
  return (
    <ExampleFrame title={title}>
      <article className="rounded-xl border border-border bg-card p-4">
        <div className="flex flex-wrap items-center gap-2">
          <LabelBadge label="INFERENCE" />
          <ConfidenceTag confidence="medium" />
        </div>
        <h4 className="mt-3 text-[13.5px] font-medium leading-snug tracking-tight">{example.title}</h4>
        <p className="mt-2 text-[12.5px] leading-relaxed text-muted-foreground">{example.statement}</p>
        <div className="mt-3.5">
          <MiniScatter points={example.points} xLabel={example.xLabel} yLabel={example.yLabel} />
        </div>
        <p className="num mt-2 text-[10.5px] uppercase tracking-[0.14em] text-muted-foreground">
          x: {example.xLabel} · y: {example.yLabel} · n = {example.points.length} · r = {example.r}
        </p>
      </article>
    </ExampleFrame>
  );
}