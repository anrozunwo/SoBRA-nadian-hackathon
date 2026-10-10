import React from "react";
import { Beaker, CircleHelp, Lightbulb, TrendingUp } from "lucide-react";
import { ConfidenceTag } from "@/components/LabelBadge";
import ExampleFrame from "@/components/guide/ExampleFrame";
import { useI18n } from "@/lib/i18n";

export default function OpportunityExample({ example, title }) {
    const { t } = useI18n();

    return (
        <ExampleFrame title={title}>
            <ul className="space-y-3">
                {example.items.map((item) => (
                    <li key={item.title} className="rounded-xl border border-border bg-card p-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <h4 className="text-[13.5px] font-medium tracking-tight">{item.title}</h4>
                            <ConfidenceTag confidence={item.confidence} />
                        </div>
                        <dl className="mt-3 space-y-2.5">
                            {[
                                { key: "why", label: t("opportunities.why"), value: item.why, Icon: Lightbulb },
                                { key: "evidence", label: t("opportunities.evidence"), value: item.evidence, Icon: TrendingUp },
                                { key: "unknown", label: t("opportunities.unknown"), value: item.unknown, Icon: CircleHelp },
                                { key: "experiment", label: t("opportunities.experiment"), value: item.experiment, Icon: Beaker },
                            ].map(({ key, label, value, Icon }) => (
                                <div key={key} className="flex items-start gap-2.5">
                                    <Icon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                                    <div>
                                        <dt className="text-[10.5px] uppercase tracking-wider text-muted-foreground">{label}</dt>
                                        <dd className="mt-0.5 text-[12.5px] leading-relaxed text-foreground/90">{value}</dd>
                                    </div>
                                </div>
                            ))}
                        </dl>
                    </li>
                ))}
            </ul>
        </ExampleFrame>
    );
}