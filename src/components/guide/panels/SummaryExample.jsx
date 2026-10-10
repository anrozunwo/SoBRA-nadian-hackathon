import React from "react";
import LabelBadge, { ConfidenceTag } from "@/components/LabelBadge";
import ExampleFrame from "@/components/guide/ExampleFrame";
import { useI18n } from "@/lib/i18n";

export default function SummaryExample({ example, title }) {
  const { t } = useI18n();

  return (
    <ExampleFrame title={title}>
      <ul className="space-y-2.5">
        {example.findings.map((finding) => (
          <li key={finding.statement} className="rounded-xl border border-border bg-card p-4">
            <div className="flex flex-wrap items-center gap-2">
              <LabelBadge label={finding.label} />
              <ConfidenceTag confidence={finding.confidence} />
              <span className="ml-auto text-[11px] text-muted-foreground">
                {finding.sources === 1
                  ? t("common.source", { count: finding.sources })
                  : t("common.sources", { count: finding.sources })}
              </span>
            </div>
            <p className="mt-2.5 text-[13px] leading-relaxed text-foreground">{finding.statement}</p>
          </li>
        ))}
      </ul>
    </ExampleFrame>
  );
}