const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ChevronDown } from "lucide-react";

import StageTimeline from "@/components/research/StageTimeline";
import { areaTitle, depthMeta, subtopicLabel } from "@/lib/researchConfig";
import { useI18n } from "@/lib/i18n";

const POLL_MS = 1500;
const MAX_CONSECUTIVE_FAILURES = 3;

export default function ResearchProgress() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t, c } = useI18n();
  const [project, setProject] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    let timer = null;
    let failures = 0;

    const tick = async () => {
      try {
        const response = await db.functions.invoke("researchEngine", { action: "step", project_id: id });
        if (cancelled) return;
        failures = 0;
        const next = response.data && response.data.project;
        if (next) setProject(next);
        if (next && next.status === "complete") {
          navigate(`/results/${id}`);
          return;
        }
        if (next && next.status === "failed") return;
      } catch (err) {
        if (cancelled) return;
        failures += 1;
        if (failures >= MAX_CONSECUTIVE_FAILURES) {
          setError(t("progress.error"));
          return;
        }
      }
      timer = setTimeout(tick, POLL_MS);
    };

    tick();
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, navigate]);

  const config = project && project.config;

  return (
    <div className="bg-background">
      <main className="mx-auto max-w-3xl px-5 py-8 sm:py-12">
        <p className="text-[11px] uppercase tracking-[0.16em] text-muted-foreground">{t("progress.eyebrow")}</p>
        <h1 className="mt-2.5 font-display text-2xl leading-snug tracking-tight text-balance">
          {project ? project.title : t("progress.preparing")}
        </h1>
        {config && (
          <p className="mt-2.5 text-[13px] text-muted-foreground">
            {areaTitle(config.research_area, c)} · {subtopicLabel(config.research_area, config.subtopic, c)} ·{" "}
            {depthMeta(config.depth, t).title}
          </p>
        )}

        {project && project.status === "failed" && (
          <div className="mt-6 rounded-2xl border border-destructive/20 bg-destructive/5 p-5">
            <p className="text-[13.5px] leading-relaxed text-foreground">
              {project.error || t("progress.notAccepted")}
            </p>
            <button
              type="button"
              onClick={() => navigate("/configure")}
              className="mt-4 rounded-full bg-primary px-4 py-2.5 text-[13px] font-medium text-primary-foreground"
            >
              {t("progress.chooseTopic")}
            </button>
          </div>
        )}

        {error && (
          <div className="mt-6 rounded-2xl border border-destructive/20 bg-destructive/5 p-5 text-[13.5px] text-foreground">
            {error}
          </div>
        )}

        {!error && (
          <div className="mt-6">
            <StageTimeline
              stages={(project && project.stages) || []}
              progress={(project && project.progress) || 0}
              status={(project && project.status) || "running"}
            />
          </div>
        )}

        {project && (project.queries || []).length > 0 && (
          <details className="group mt-4 rounded-2xl border border-border bg-card p-5">
            <summary className="flex cursor-pointer items-center justify-between gap-3 text-[12px] font-medium text-foreground">
              <span className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
                {t("progress.searchStrategy")} ({project.queries.length})
              </span>
              <ChevronDown className="h-4 w-4 text-muted-foreground transition-transform group-open:rotate-180" />
            </summary>
            <div className="mt-3 flex flex-wrap gap-2">
              {project.queries.map((query) => (
                <span key={query} className="rounded-full bg-surface px-3 py-1 text-[12px] text-foreground/80">
                  {query}
                </span>
              ))}
            </div>
            {project.focus && (
              <p className="mt-3 text-[12.5px] leading-relaxed text-muted-foreground">{project.focus}</p>
            )}
          </details>
        )}

        {project && (project.provider_notes || []).length > 0 && (
          <details className="group mt-4 rounded-2xl border border-hypothesis/25 bg-hypothesis-soft p-5">
            <summary className="flex cursor-pointer items-center justify-between gap-3">
              <span className="text-[11px] uppercase tracking-[0.14em] text-hypothesis">
                {t("progress.providerNotes")} ({project.provider_notes.length})
              </span>
              <ChevronDown className="h-4 w-4 text-hypothesis transition-transform group-open:rotate-180" />
            </summary>
            <ul className="mt-3 space-y-1.5 text-[12.5px] leading-relaxed text-foreground/80">
              {project.provider_notes.slice(0, 4).map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
            <p className="mt-3 text-[12px] text-muted-foreground">{t("progress.continues")}</p>
          </details>
        )}

        {project && typeof project.papers_found === "number" && project.papers_found > 0 && (
          <p className="mt-5 text-[12.5px] text-muted-foreground num">
            {t("progress.counters", {
              found: project.papers_found,
              selected: project.papers_selected || 0,
              done: project.cursor || 0,
              total: project.extraction_total || 0,
            })}
          </p>
        )}
      </main>
    </div>
  );
}