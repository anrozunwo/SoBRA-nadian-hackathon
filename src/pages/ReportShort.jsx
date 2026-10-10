const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

import SectionCard from "@/components/results/SectionCard";
import ExecutiveSummary from "@/components/results/ExecutiveSummary";
import LiteratureOverview from "@/components/results/LiteratureOverview";
import ExperimentTable from "@/components/results/ExperimentTable";
import TrendCharts from "@/components/results/TrendCharts";
import Contradictions from "@/components/results/Contradictions";
import GapsPanel from "@/components/results/GapsPanel";
import OpportunitiesPanel from "@/components/results/OpportunitiesPanel";
import EvidencePanel from "@/components/results/EvidencePanel";
import ExportShareBar from "@/components/results/ExportShareBar";
import PaperDialog from "@/components/results/PaperDialog";
import { areaTitle, depthMeta, subtopicLabel, metricLabels } from "@/lib/researchConfig";
import { useI18n } from "@/lib/i18n";

/** Public, shareable 2-column report view served at /r/{shortId}. */
export default function ReportShort() {
  const { id } = useParams();
  const { t, c } = useI18n();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [selectedPapers, setSelectedPapers] = useState(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await db.functions.invoke("researchEngine", { action: "getByShortId", short_id: id });
        if (!cancelled) setData(res.data);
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
      (map[item.insight_id] ||= []).push(item);
    }
    return map;
  }, [data]);

  const insightsById = useMemo(() => {
    const map = {};
    for (const i of (data && data.insights) || []) map[i.id] = i;
    return map;
  }, [data]);

  if (error || !data) {
    return (
      <div className="bg-background">
        {error ? (
          <main className="mx-auto max-w-3xl px-5 py-14">
            <p className="text-[14px] text-foreground">{error}</p>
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
  const config = project.config || {};
  const depth = depthMeta(project.depth || config.depth, t);
  const findings = insights.filter((i) => i.kind === "finding");
  const trends = insights.filter((i) => i.kind === "trend");
  const contradictions = insights.filter((i) => i.kind === "contradiction");
  const gaps = insights.filter((i) => i.kind === "gap");
  const opportunities = insights.filter((i) => i.kind === "opportunity");
  const claims = insights.filter((i) => (evidenceByInsight[i.id] || []).length > 0);
  const metrics = metricLabels(config.metrics, c);
  const hasData = experiments.some((e) => e.data_reported);

  const section = (key, eyebrow, title, desc, body) =>
    body && (
      <SectionCard id={key} eyebrow={eyebrow} title={title} description={desc}>
        {body}
      </SectionCard>
    );

  return (
    <div className="bg-background">
      <main className="mx-auto max-w-6xl px-5 py-7">
        <Link
          to={`/results/${project.id}`}
          className="inline-flex items-center gap-1.5 text-[12.5px] text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          {t("results.backToLog")}
        </Link>

        <div className="mt-4 grid gap-6 lg:grid-cols-[1fr_340px]">
          {/* Left column — the report */}
          <div className="min-w-0 space-y-5">
            <section className="rounded-3xl border border-border bg-card p-6">
              <p className="text-[11px] uppercase tracking-[0.16em] text-muted-foreground">{t("results.reportTitle")}</p>
              <h1 className="mt-2.5 font-display text-xl leading-snug tracking-tight sm:text-2xl">
                {config.question || project.title}
              </h1>
              {project.focus && (
                <p className="mt-2.5 max-w-2xl text-[12.5px] leading-relaxed text-muted-foreground">{project.focus}</p>
              )}
            </section>

            {section("summary", t("sec.summary.eyebrow"), t("sec.summary.title"), t("sec.summary.desc"),
              findings.length ? <ExecutiveSummary findings={findings} evidenceByInsight={evidenceByInsight} /> : null)}
            {section("literature", t("sec.literature.eyebrow"), t("sec.literature.title"), t("sec.literature.desc"),
              papers.length ? <LiteratureOverview papers={papers} experiments={experiments} /> : null)}
            {section("comparison", t("sec.comparison.eyebrow"), t("sec.comparison.title"), t("sec.comparison.desc"),
              hasData ? <ExperimentTable experiments={experiments} onSelectPaper={(pid) => pid && setSelectedPapers([pid])} /> : null)}
            {section("trends", t("sec.trends.eyebrow"), t("sec.trends.title"), t("sec.trends.desc"),
              trends.length ? <TrendCharts trends={trends} evidenceByInsight={evidenceByInsight} onSelectPapers={(pids) => pids.length && setSelectedPapers(pids)} /> : null)}
            {section("contradictions", t("sec.contradictions.eyebrow"), t("sec.contradictions.title"), t("sec.contradictions.desc"),
              contradictions.length ? <Contradictions contradictions={contradictions} evidenceByInsight={evidenceByInsight} /> : null)}
            {section("gaps", t("sec.gaps.eyebrow"), t("sec.gaps.title"), t("sec.gaps.desc"),
              gaps.length ? <GapsPanel gaps={gaps} evidenceByInsight={evidenceByInsight} /> : null)}
            {section("opportunities", t("sec.opportunities.eyebrow"), t("sec.opportunities.title"), t("sec.opportunities.desc"),
              opportunities.length ? <OpportunitiesPanel opportunities={opportunities} evidenceByInsight={evidenceByInsight} /> : null)}
          </div>

          {/* Right column — sticky sidebar: meta, share, evidence */}
          <aside className="space-y-4 lg:sticky lg:top-4 lg:max-h-[calc(100vh-2rem)] lg:self-start lg:overflow-y-auto">
            <section className="rounded-3xl border border-border bg-card p-5">
              <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
                <div>
                  <dt className="text-[10.5px] uppercase tracking-wider text-muted-foreground">{t("results.area")}</dt>
                  <dd className="mt-0.5 text-[13px] text-foreground">
                    {areaTitle(config.research_area, c)}
                    <span className="block text-[11.5px] text-muted-foreground">{subtopicLabel(config.research_area, config.subtopic, c)}</span>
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
                    {project.papers_analyzed || papers.length}
                    <span className="block text-[11.5px] text-muted-foreground">{t("results.papersFound", { count: project.papers_found || 0 })}</span>
                  </dd>
                </div>
                <div>
                  <dt className="text-[10.5px] uppercase tracking-wider text-muted-foreground">{t("results.metrics")}</dt>
                  <dd className="mt-0.5 text-[13px] leading-snug text-foreground">
                    {metrics.length ? metrics.join(", ") : t("common.notSpecified")}
                  </dd>
                </div>
              </dl>
            </section>

            <ExportShareBar project={project} data={data} />

            {section("evidence", t("sec.evidence.eyebrow"), t("sec.evidence.title"), t("sec.evidence.desc"),
              claims.length ? <EvidencePanel claims={claims} evidenceByInsight={evidenceByInsight} project={project} /> : null)}
          </aside>
        </div>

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
    </div>
  );
}