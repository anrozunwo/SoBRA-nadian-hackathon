import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, CalendarRange, Gauge, Layers } from "lucide-react";
import {
    RESEARCH_AREAS, EXAMPLE_QUESTIONS, areaById, areaTitle, areaSummary, defaultConfigFor,
    depthMeta, exampleMeta,
} from "@/lib/researchConfig";
import { writeDraft } from "@/lib/researchDraft";
import { useGuide } from "@/lib/guideContent";
import { useI18n } from "@/lib/i18n";

/** Live configuration preview: pick an area, watch the draft fill in. */
export default function ConfigExplorer() {
    const navigate = useNavigate();
    const { t, c } = useI18n();
    const guide = useGuide();
    const [areaId, setAreaId] = useState("anode_materials");

    const area = areaById(areaId);
    const AreaIcon = area.icon;
    const example = EXAMPLE_QUESTIONS.find((item) => item.research_area === areaId);
    const exampleData = example ? exampleMeta(example, c) : null;
    const scope = depthMeta("standard", t).papers;

    const startFromArea = () => {
        const base = defaultConfigFor(areaId);
        writeDraft(
            exampleData
                ? { ...base, question: exampleData.question, subtopic: exampleData.subtopic, metrics: exampleData.metrics }
                : base
        );
        navigate("/configure");
    };

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
                {RESEARCH_AREAS.map((item) => {
                    const Icon = item.icon;
                    const active = item.id === areaId;
                    return (
                        <button
                            key={item.id}
                            type="button"
                            onClick={() => setAreaId(item.id)}
                            aria-pressed={active}
                            className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-[12.5px] transition-colors ${active
                                    ? "border-primary/30 bg-primary/10 font-medium text-primary"
                                    : "border-border bg-card text-muted-foreground hover:border-primary/25 hover:text-foreground"
                                }`}
                        >
                            <Icon className="h-3.5 w-3.5" />
                            {areaTitle(item.id, c)}
                        </button>
                    );
                })}
            </div>

            <div className="rounded-2xl border border-border bg-card p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                            <AreaIcon className="h-4 w-4" />
                        </span>
                        <div>
                            <p className="text-[10.5px] uppercase tracking-[0.14em] text-muted-foreground">{guide.setup.previewTitle}</p>
                            <h3 className="mt-1 text-[15px] font-medium tracking-tight">{areaTitle(areaId, c)}</h3>
                            <p className="mt-1.5 max-w-xl text-[12.5px] leading-relaxed text-muted-foreground">
                                {areaSummary(areaId, c)}
                            </p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={startFromArea}
                        className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-[12.5px] font-medium text-primary-foreground transition-opacity hover:opacity-90"
                    >
                        {guide.setup.useArea}
                        <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                </div>

                <dl className="mt-5 grid gap-4 sm:grid-cols-2">
                    <div>
                        <dt className="flex items-center gap-1.5 text-[10.5px] uppercase tracking-[0.14em] text-muted-foreground">
                            <Layers className="h-3 w-3" />
                            {guide.setup.previewSubtopics}
                        </dt>
                        <dd className="mt-2 flex flex-wrap gap-1.5">
                            {area.subtopics.map((id) => (
                                <span key={id} className="rounded-full bg-surface px-2.5 py-0.5 text-[11.5px] text-foreground/80">
                                    {c.subtopics[id] || id}
                                </span>
                            ))}
                        </dd>
                    </div>
                    <div>
                        <dt className="flex items-center gap-1.5 text-[10.5px] uppercase tracking-[0.14em] text-muted-foreground">
                            <Gauge className="h-3 w-3" />
                            {guide.setup.previewMetrics}
                        </dt>
                        <dd className="mt-2 flex flex-wrap gap-1.5">
                            {area.defaultMetrics.map((id) => (
                                <span key={id} className="rounded-full bg-surface px-2.5 py-0.5 text-[11.5px] text-foreground/80">
                                    {c.metrics[id] || id}
                                </span>
                            ))}
                        </dd>
                    </div>
                    <div>
                        <dt className="flex items-center gap-1.5 text-[10.5px] uppercase tracking-[0.14em] text-muted-foreground">
                            <CalendarRange className="h-3 w-3" />
                            {guide.setup.previewScope}
                        </dt>
                        <dd className="num mt-2 text-[13px] text-foreground">{scope}</dd>
                    </div>
                    <div>
                        <dt className="text-[10.5px] uppercase tracking-[0.14em] text-muted-foreground">
                            {guide.setup.previewQuestion}
                        </dt>
                        <dd className="mt-2 text-[13px] leading-relaxed text-foreground/90">
                            {exampleData ? exampleData.question : t("common.notSpecified")}
                        </dd>
                    </div>
                </dl>

                <p className="mt-4 border-t border-border pt-3 text-[11.5px] leading-relaxed text-muted-foreground">
                    {guide.setup.previewNote}
                </p>
            </div>
        </div>
    );
}