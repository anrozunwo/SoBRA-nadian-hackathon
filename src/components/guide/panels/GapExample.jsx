import React from "react";
import { Telescope } from "lucide-react";
import { ConfidenceTag } from "@/components/LabelBadge";
import ExampleFrame from "@/components/guide/ExampleFrame";
import { gapCategoryLabel } from "@/lib/researchConfig";
import { useI18n } from "@/lib/i18n";

export default function GapExample({ example, title }) {
  const { t, c } = useI18n();

  return (
    <ExampleFrame title={title}>
      <ul className="space-y-3">
        {example.items.map((item) => (
          <li key={item.title} className="rounded-xl border border-border bg-card p-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-hypothesis/30 bg-hypothesis-soft px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-hypothesis">
                <Telescope className="h-3 w-3" />
                {gapCategoryLabel(item.category, c) || t("gaps.fallback")}
              </span>
              <ConfidenceTag confidence={item.confidence} />
            </div>
            <h4 className="mt-2.5 text-[13.5px] font-medium tracking-tight">{item.title}</h4>
            <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted-foreground">{item.statement}</p>
            <p className="mt-2.5 text-[11px] uppercase tracking-wider text-muted-foreground">
              {t("gaps.supporting", { count: item.sources })}
            </p>
          </li>
        ))}
      </ul>
    </ExampleFrame>
  );
}