const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, FileText } from "lucide-react";

import { depthMeta, areaTitle } from "@/lib/researchConfig";
import { useI18n } from "@/lib/i18n";
import LogOwner from "@/components/projects/LogOwner";

const STATUS_STYLE = {
  complete: "border-fact/25 bg-fact-soft text-fact",
  running: "border-inference/25 bg-inference-soft text-inference",
  queued: "border-border bg-surface text-muted-foreground",
  failed: "border-destructive/25 bg-destructive/10 text-destructive",
};

export default function Projects() {
  const { t, c } = useI18n();
  const [projects, setProjects] = useState(null);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    (async () => {
      try {
        const list = await db.entities.ResearchProject.list("-created_date", 40);
        setProjects(list);
      } catch (err) {
        setError(t("projects.error"));
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="bg-background">
      <main className="mx-auto max-w-5xl px-5 py-8 sm:py-12">
        <p className="text-[11px] uppercase tracking-[0.16em] text-muted-foreground">{t("projects.eyebrow")}</p>
        <h1 className="mt-2.5 font-display text-2xl tracking-tight sm:text-3xl">{t("projects.title")}</h1>

        {error && <p className="mt-6 text-[13.5px] text-destructive">{error}</p>}

        {projects && projects.length === 0 && (
          <div className="mt-6 rounded-2xl border border-border bg-card p-8 text-center">
            <p className="text-[14px] text-foreground">{t("projects.empty")}</p>
            <p className="mx-auto mt-2 max-w-md text-[13px] leading-relaxed text-muted-foreground">
              {t("projects.emptyBody")}
            </p>
            <button
              type="button"
              onClick={() => navigate("/configure")}
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-3 text-[13.5px] font-medium text-primary-foreground"
            >
              {t("projects.start")}
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}

        {projects && projects.length > 0 && (
          <div className="mt-6 space-y-2.5">
            {projects.map((project) => {
              const config = project.config || {};
              const depth = depthMeta(project.depth || config.depth, t);
              const status = project.status in STATUS_STYLE ? project.status : "running";
              return (
                <Link
                  key={project.id}
                  to={project.status === "complete" ? `/results/${project.id}` : `/research/${project.id}`}
                  className="flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-border bg-card p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md"
                >
                  <div className="flex min-w-0 flex-1 items-start gap-3">
                    <FileText className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                    <div className="min-w-0">
                      <p className="text-[14px] leading-snug text-foreground">{project.title}</p>
                      <p className="mt-1.5 text-[12px] text-muted-foreground">
                        {areaTitle(config.research_area, c)} · {depth.title}
                        {project.papers_analyzed > 0 ? ` · ${t("projects.papersAnalysed", { count: project.papers_analyzed })}` : ""}
                      </p>
                      <div className="mt-2">
                        <LogOwner name={project.owner_name} date={project.created_date} />
                      </div>
                    </div>
                  </div>
                  <span
                    className={`shrink-0 rounded-full border px-3 py-1 text-[10.5px] font-semibold uppercase tracking-wider ${STATUS_STYLE[status]}`}
                  >
                    {t(`projects.status.${status}`)}
                  </span>
                </Link>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}