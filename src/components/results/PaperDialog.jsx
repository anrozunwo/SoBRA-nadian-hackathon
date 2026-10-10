import React from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import PaperCard from "@/components/results/PaperCard";
import { useI18n } from "@/lib/i18n";

/**
 * Opened from a chart point or a comparison-table row: the papers behind that
 * selection, with the values extracted from them and the evidence they carry.
 */
export default function PaperDialog({
    open, onOpenChange, paperIds = [], papers = [], experiments = [], evidence = [], insightsById = {},
}) {
    const { t } = useI18n();

    const paperById = new Map(papers.map((paper) => [paper.id, paper]));
    const experimentByPaper = new Map(experiments.map((experiment) => [experiment.paper_id, experiment]));
    const evidenceByPaper = new Map();
    for (const item of evidence) {
        if (!item.paper_id) continue;
        evidenceByPaper.set(item.paper_id, [...(evidenceByPaper.get(item.paper_id) || []), item]);
    }
    const selected = paperIds.map((id) => paperById.get(id)).filter(Boolean);

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-h-[86vh] max-w-2xl overflow-y-auto">
                <DialogHeader>
                    <DialogTitle className="text-left font-display text-lg tracking-tight">
                        {selected.length === 1 ? t("paper.title") : t("paper.titleMany", { count: selected.length })}
                    </DialogTitle>
                </DialogHeader>
                {selected.length === 0 ? (
                    <p className="text-[13px] leading-relaxed text-muted-foreground">{t("paper.missing")}</p>
                ) : (
                    <div className="space-y-4">
                        {selected.map((paper) => (
                            <PaperCard
                                key={paper.id}
                                paper={paper}
                                experiment={experimentByPaper.get(paper.id)}
                                evidence={evidenceByPaper.get(paper.id) || []}
                                insightsById={insightsById}
                            />
                        ))}
                    </div>
                )}
            </DialogContent>
        </Dialog>
    );
}