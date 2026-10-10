import React, { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import ComparisonExample from "@/components/guide/panels/ComparisonExample";
import ContradictionExample from "@/components/guide/panels/ContradictionExample";
import EvidenceExample from "@/components/guide/panels/EvidenceExample";
import GapExample from "@/components/guide/panels/GapExample";
import LiteratureExample from "@/components/guide/panels/LiteratureExample";
import OpportunityExample from "@/components/guide/panels/OpportunityExample";
import SummaryExample from "@/components/guide/panels/SummaryExample";
import TrendExample from "@/components/guide/panels/TrendExample";
import { useGuide } from "@/lib/guideContent";
import { useI18n } from "@/lib/i18n";

const TAB_IDS = [
  "summary", "literature", "comparison", "trends",
  "contradictions", "gaps", "opportunities", "evidence",
];

const PANELS = {
  summary: SummaryExample,
  literature: LiteratureExample,
  comparison: ComparisonExample,
  trends: TrendExample,
  contradictions: ContradictionExample,
  gaps: GapExample,
  opportunities: OpportunityExample,
  evidence: EvidenceExample,
};

/** Walk the eight report sections, each with a hand-made illustrative panel. */
export default function ReportExplorer() {
  const { t } = useI18n();
  const guide = useGuide();
  const [active, setActive] = useState("summary");

  return (
    <Tabs value={active} onValueChange={setActive}>
      <p className="text-[12.5px] text-muted-foreground">{guide.report.hint}</p>
      <TabsList className="mt-3 h-auto w-full flex-wrap justify-start gap-1 bg-surface p-1.5">
        {TAB_IDS.map((id) => (
          <TabsTrigger key={id} value={id} className="text-[12.5px]">
            {t(`tab.${id}`)}
          </TabsTrigger>
        ))}
      </TabsList>

      {TAB_IDS.map((id) => {
        const entry = guide.report.tabs[id];
        const Panel = PANELS[id];
        return (
          <TabsContent key={id} value={id} className="mt-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-border bg-card p-4">
                <p className="text-[10.5px] uppercase tracking-[0.14em] text-muted-foreground">
                  {guide.report.purpose}
                </p>
                <p className="mt-2 text-[12.5px] leading-relaxed text-muted-foreground">{entry.purpose}</p>
              </div>
              <div className="rounded-2xl border border-primary/25 bg-primary/5 p-4">
                <p className="text-[10.5px] uppercase tracking-[0.14em] text-muted-foreground">
                  {guide.report.lookFor}
                </p>
                <p className="mt-2 text-[13px] leading-relaxed text-foreground/90">{entry.lookFor}</p>
              </div>
            </div>
            <div className="mt-3">
              <Panel example={entry.example} title={t(`tab.${id}`)} />
            </div>
          </TabsContent>
        );
      })}
    </Tabs>
  );
}