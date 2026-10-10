import React from "react";
import ExampleFrame from "@/components/guide/ExampleFrame";
import MiniBar from "@/components/guide/MiniBar";
import { useI18n } from "@/lib/i18n";

export default function LiteratureExample({ example, title }) {
  const { t } = useI18n();

  return (
    <ExampleFrame title={title}>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <div className="rounded-xl border border-border bg-card p-3.5">
          <p className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">{t("lit.timeline")}</p>
          <div className="mt-2">
            <MiniBar points={example.timeline} height={200} />
          </div>
        </div>

        <div className="space-y-3">
          <dl className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-border bg-card p-3.5">
              <dt className="text-[10.5px] uppercase tracking-wider text-muted-foreground">{t("lit.papers")}</dt>
              <dd className="num mt-1 text-[20px] font-semibold tracking-tight">{example.papers}</dd>
              <dd className="num mt-0.5 text-[11.5px] text-muted-foreground">
                {t("lit.papersHint", { span: example.span })}
              </dd>
            </div>
            <div className="rounded-xl border border-border bg-card p-3.5">
              <dt className="text-[10.5px] uppercase tracking-wider text-muted-foreground">{t("lit.materials")}</dt>
              <dd className="mt-1.5 flex flex-wrap gap-1.5">
                {example.materials.slice(0, 3).map((material) => (
                  <span key={material} className="rounded-full bg-surface px-2 py-0.5 text-[11px] text-foreground/80">
                    {material}
                  </span>
                ))}
              </dd>
            </div>
          </dl>
          <p className="rounded-xl bg-surface/60 p-3 text-[11.5px] leading-relaxed text-muted-foreground">
            {example.note}
          </p>
        </div>
      </div>
    </ExampleFrame>
  );
}