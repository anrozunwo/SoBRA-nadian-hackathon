const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, ChevronDown } from "lucide-react";

import StageTimeline from "@/components/research/StageTimeline";
import SectionCard from "@/components/results/SectionCard";
import ExecutiveSummary from "@/components/results/ExecutiveSummary";
import LiteratureOverview from "@/components/results/LiteratureOverview";
import ExperimentTable from "@/components/results/ExperimentTable";
import TrendCharts from "@/components/results/TrendCharts";
import PaperDialog from "@/components/results/PaperDialog";
import Contradictions from "@/components/results/Contradictions";
import GapsPanel from "@/components/results/GapsPanel";
import OpportunitiesPanel from "@/components/results/OpportunitiesPanel";
import EvidencePanel from "@/components/results/EvidencePanel";
import { LabelLegend } from "@/components/LabelBadge";
import { areaTitle, depthMeta, subtopicLabel, metricLabels, openAccessLabel } from "@/lib/researchConfig";
import { useI18n } from "@/lib/i18n";

const SECTION_META = {
  summary: { label: "tab.summary", eyebrow: "sec.summary.eyebrow", title: "sec.summary.title", desc: "sec.summary.desc" },
  literature: { label: "tab.literature", eyebrow: "sec.literature.eyebrow", title: "sec.literature.title", desc: "sec.literature.desc" },
  comparison: { label: "tab.comparison", eyebrow: "sec.comparison.eyebrow", title: "sec.comparison.title", desc: "sec.comparison.desc" },
  trends: { label: "tab.trends", eyebrow: "sec.trends.eyebrow", title: "sec.trends.title", desc: "sec.trends.desc" },
  contradictions: { label: "tab.contradictions", eyebrow: "sec.contradictions.eyebrow", title: "sec.contradictions.title", desc: "sec.contradictions.desc" },
  gaps: { label: "tab.gaps", eyebrow: "sec.gaps.eyebrow", title: "sec.gaps.title", desc: "sec.gaps.desc" },
  opportunities: { label: "tab.opportunities", eyebrow: "sec.opportunities.eyebrow", title: "sec.opportunities.title", desc: "sec.opportunities.desc" },
  evidence: { label: "tab.evidence", eyebrow: "sec.evidence.eyebrow", title: "sec.evidence.title", desc: "sec.evidence.desc" },
};

export default function Results() {
  const { id } = useParams();
  const { t, c } = useI18n();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [tab, setTab] = useState(() => window.location.hash.replace("#", "") || "summary");
  const [selectedPapers, setSelectedPapers] = useState(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const response = await db.functions.invoke("researchEngine", { action: "get", project_id: id });
        if (!cancelled) setData(response.data);
      } catch (err) {
        if (!cancelled) setError(t("results.loadError"));
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const evidenceByInsight = useMemo(() => {
    const map = {};
    for (const item of (data && data.evidence) || []) {
      if (!item.insight_id) continue;
      if (!map[item.insight_id]) map[item.insight_id] = [];
      map[item.insight_id].push(item);
    }
    return map;
  }, [data]);

  const insightsById = useMemo(() => {
    const map = {};
    for (const insight of (data && data.insights) || []) map[insight.id] = insight;
    return map;
  }, [data]);

  const selectTab = (next) => {
    setTab(next);
    window.history.replaceState(null, "", `#${next}`);
  };

  if (error || !data) {
    return (
      <div className="bg-background">
        {error ? (
          <main className="mx-auto max-w-3xl px-5 py-14">
            <p className="text-[14px] text-foreground">{error}</p>
            <Link to="/projects" className="mt-4 inline-block text-[13px] text-primary underline underline-offset-4">
              {t("results.backToLog")}
            </Link>
          </main>
        ) : (
          <div className="flex h-[60vh] items-center justify-center">
            <div className="h-7 w-7 animate-spin rounded-full border-2 border-border border-t-primary" />
          </div>
        )}
      </div>
    );
  }

  const project = data.project || {};
  const papers = data.papers || [];
  const experiments = data.experiments || [];
  const insights = data.insights || [];

  if (project.status === "running" || project.status === "queued") {
    return (
      <div className="bg-background">
        <main className="mx-auto max-w-3xl px-5 py-8 sm:py-12">
          <p className="text-[11px] uppercase tracking-[0.16em] text-muted-foreground">{t("results.stillRunning")}</p>
          <h1 className="mt-2.5 font-display text-2xl tracking-tight">{project.title}</h1>
          <p className="mt-2.5 text-[13.5px] text-muted-foreground">{t("results.stillRunningBody")}</p>
          <div className="mt-6">
            <StageTimeline stages={project.stages || []} progress={project.progress || 0} status={project.status} />
          </div>
          <Link to={`/research/${id}`} className="mt-5 inline-block text-[13px] text-primary underline underline-offset-4">
            {t("results.openLive")}
          </Link>
        </main>
      </div>
    );
  }

  if (project.status === "failed") {
    return (
      <div className="bg-background">
        <main className="mx-auto max-w-3xl px-5 py-14">
          <p className="text-[11px] uppercase tracking-[0.16em] text-muted-foreground">{t("results.notAccepted")}</p>
          <h1 className="mt-2.5 font-display text-2xl tracking-tight">{t("results.outOfScope")}</h1>
          <p className="mt-4 rounded-2xl border border-border bg-card p-5 text-[13.5px] leading-relaxed text-foreground">
            {project.error}
          </p>
          <Link
            to="/configure"
            className="mt-5 inline-block rounded-full bg-primary px-5 py-3 text-[13.5px] font-medium text-primary-foreground"
          >
            {t("results.configure")}
          </Link>
        </main>
      </div>
    );
  }

  const config = project.config || {};
  const depth = depthMeta(project.depth || config.depth, t);
  const findings = insights.filter((insight) => insight.kind === "finding");
  const trends = insights.filter((insight) => insight.kind === "trend");
  const contradictions = insights.filter((insight) => insight.kind === "contradiction");
  const gaps = insights.filter((insight) => insight.kind === "gap");
  const opportunities = insights.filter((insight) => insight.kind === "opportunity");
  const claims = insights.filter((insight) => (evidenceByInsight[insight.id] || []).length > 0);
  const analysed = project.papers_analyzed || papers.length;
  const metrics = metricLabels(config.metrics, c);

  const counts = {
    summary: findings.length,
    literature: papers.length,
    comparison: experiments.filter((experiment) => experiment.data_reported).length,
    trends: trends.length,
    contradictions: contradictions.length,
    gaps: gaps.length,
    opportunities: opportunities.length,
    evidence: claims.length,
  };

  const order = ["summary", "literature", "comparison", "trends", "contradictions", "gaps", "opportunities", "evidence"]
    .filter((key) => (key === "contradictions" ? contradictions.length > 0 : true) && (key === "evidence" ? claims.length > 0 : true));

  const activeTab = order.includes(tab) ? tab : "summary";
  const activeIndex = order.indexOf(activeTab);
  const activeMeta = SECTION_META[activeTab];
  const nextTab = order[activeIndex + 1];

  const panels = {
    summary: (
      <ExecutiveSummary findings={findings} evidenceByInsight={evidenceByInsight} />
    ),
    literature: <LiteratureOverview papers={papers} experiments={experiments} />,
    comparison: (
      <ExperimentTable
        experiments={experiments}
        onSelectPaper={(paperId) => paperId && setSelectedPapers([paperId])}
      />
    ),
    trends: (
      <TrendCharts
        trends={trends}
        evidenceByInsight={evidenceByInsight}
        onSelectPapers={(paperIds) => paperIds.length && setSelectedPapers(paperIds)}
      />
    ),
    contradictions: <Contradictions contradictions={contradictions} evidenceByInsight={evidenceByInsight} />,
    gaps: <GapsPanel gaps={gaps} evidenceByInsight={evidenceByInsight} />,
    opportunities: <OpportunitiesPanel opportunities={opportunities} evidenceByInsight={evidenceByInsight} />,
    evidence: <EvidencePanel claims={claims} evidenceByInsight={evidenceByInsight} project={project} />,
  };

  return (
    <div className="bg-background">
      <div className="sticky top-14 z-30 border-b border-border bg-background/90 backdrop-blur-md md:top-0">
        <div className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-5 py-2">
          {order.map((key) => {
            const active = key === activeTab;
            return (
              <button
                key={key}
                type="button"
                onClick={() => selectTab(key)}
                aria-current={active ? "page" : undefined}
                className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-[12.5px] transition-colors ${
                  active ? "bg-surface font-medium text-foreground" : "text-muted-foreground hover:bg-surface/70 hover:text-foreground"
                }`}
              >
                {t(SECTION_META[key].label)}
                {counts[key] > 0 && <span className="text-[11px] text-muted-foreground/80 num">{counts[key]}</span>}
              </button>
            );
          })}
        </div>
      </div>

      <main className="mx-auto max-w-6xl space-y-5 px-5 py-7">
        <section className="rounded-3xl border border-border bg-card p-5 sm:p-6">
          <p className="text-[11px] uppercase tracking-[0.16em] text-muted-foreground">{t("results.eyebrow")}</p>
          <h1 className="mt-2.5 max-w-3xl font-display text-xl leading-snug tracking-tight text-balance sm:text-2xl">
            {config.question || project.title}
          </h1>
          {project.focus && (
            <p className="mt-2.5 max-w-2xl text-[12.5px] leading-relaxed text-muted-foreground">{project.focus}</p>
          )}

          <dl className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <dt className="text-[10.5px] uppercase tracking-wider text-muted-foreground">{t("results.area")}</dt>
              <dd className="mt-0.5 text-[13px] text-foreground">
                {areaTitle(config.research_area, c)}
                <span className="block text-[11.5px] text-muted-foreground">
                  {subtopicLabel(config.research_area, config.subtopic, c)}
                </span>
              </dd>
            </div>
            <div>
              <dt className="text-[10.5px] uppercase tracking-wider text-muted-foreground">{t("results.depth")}</dt>
              <dd className="mt-0.5 text-[13px] text-foreground">
                {depth.title}
                <span className="block text-[11.5px] text-muted-foreground">{t("results.target", { scope: depth.papers })}</span>
              </dd>
            </div>
            <div>
              <dt className="text-[10.5px] uppercase tracking-wider text-muted-foreground">{t("results.papersAnalysed")}</dt>
              <dd className="mt-0.5 text-[13px] text-foreground num">
                {analysed}
                <span className="block text-[11.5px] text-muted-foreground">
                  {t("results.papersFound", { count: project.papers_found || 0 })}
                </span>
              </dd>
            </div>
            <div>
              <dt className="text-[10.5px] uppercase tracking-wider text-muted-foreground">{t("results.metrics")}</dt>
              <dd className="mt-0.5 text-[13px] leading-snug text-foreground">
                {metrics.length ? metrics.join(", ") : t("common.notSpecified")}
              </dd>
            </div>
          </dl>

          <details className="mt-4 border-t border-border pt-3">
            <summary className="flex cursor-pointer items-center gap-1.5 text-[11.5px] font-medium text-primary/90">
              <ChevronDown className="h-3.5 w-3.5" />
              {t("results.legend")}
            </summary>
            <div className="mt-3">
              <LabelLegend />
            </div>
            {project.completed_at && (
              <p className="mt-3 text-[11.5px] text-muted-foreground num">
                {t("results.runCompleted", {
                  date: new Date(project.completed_at).toLocaleString(),
                  access: openAccessLabel(config.open_access, c),
                })}
              </p>
            )}
          </details>
        </section>

        {analysed === 0 ? (
          <section className="rounded-3xl border border-hypothesis/25 bg-hypothesis-soft p-6">
            <p className="text-[13.5px] leading-relaxed text-hypothesis">
              {project.notes || t("results.noLiterature")}
            </p>
          </section>
        ) : (
          <SectionCard
            id={activeTab}
            eyebrow={t(activeMeta.eyebrow)}
            title={t(activeMeta.title)}
            description={t(activeMeta.desc)}
          >
            {panels[activeTab]}
          </SectionCard>
        )}

        {activeTab === "evidence" && (
          <section className="rounded-3xl border border-primary/30 bg-primary/5 p-6 text-center">
            <Link
              to={`/r/${project.short_id}`}
              className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-[14px] font-semibold text-primary-foreground shadow-sm transition-opacity hover:opacity-90"
            >
              {t("results.seeReport")}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </section>
        )}

        <PaperDialog
          open={!!selectedPapers}
          onOpenChange={(next) => !next && setSelectedPapers(null)}
          paperIds={selectedPapers || []}
          papers={papers}
          experiments={experiments}
          evidence={data.evidence || []}
          insightsById={insightsById}
        />

      </main>

      <div className="sticky bottom-0 z-30 border-t border-border bg-background/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-2 px-5 py-3">
          {activeIndex > 0 && (
            <button
              type="button"
              onClick={() => selectTab(order[activeIndex - 1])}
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3.5 py-2 text-[12.5px] font-medium transition-colors hover:border-primary/30"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              {t(SECTION_META[order[activeIndex - 1]].label)}
            </button>
          )}
          {nextTab && (
            <button
              type="button"
              onClick={() => selectTab(nextTab)}
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3.5 py-2 text-[12.5px] font-medium transition-colors hover:border-primary/30"
            >
              {t("results.next", { label: t(SECTION_META[nextTab].label) })}
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}