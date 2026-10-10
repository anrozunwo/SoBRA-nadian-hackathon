const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AlertTriangle, ArrowLeft, Play, User } from "lucide-react";

import {
  areaById, areaTitle, depthMeta, metricLabels, researchTypeLabels, openAccessLabel,
  subtopicLabel, temperatureLabel, EXAMPLE_QUESTIONS, defaultConfigFor, exampleMeta,
} from "@/lib/researchConfig";
import { readDraft, writeDraft } from "@/lib/researchDraft";
import { useI18n } from "@/lib/i18n";

function PlanRow({ label, value }) {
  return (
    <div className="flex flex-col gap-1 border-b border-border py-3 last:border-b-0 sm:flex-row sm:items-baseline sm:gap-6">
      <span className="w-44 shrink-0 text-[10.5px] uppercase tracking-[0.14em] text-muted-foreground">{label}</span>
      <span className="text-[13.5px] leading-relaxed text-foreground">{value}</span>
    </div>
  );
}

export default function Review() {
  const navigate = useNavigate();
  const { t, c, language } = useI18n();
  const [draft, setDraft] = useState(() => readDraft());
  const [rejection, setRejection] = useState("");
  const [starting, setStarting] = useState(false);
  const [me, setMe] = useState(null);
  const [name, setName] = useState("");

  useEffect(() => {
    if (!draft) navigate("/configure", { replace: true });
  }, [draft, navigate]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const user = await db.auth.me();
        if (cancelled) return;
        setMe(user);
        setName(user.full_name || "");
      } catch (error) {
        if (!cancelled) setMe(null);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  if (!draft) return null;

  const depth = depthMeta(draft.depth, t);
  const metrics = metricLabels(draft.metrics, c);
  const examples = EXAMPLE_QUESTIONS.map((item) => exampleMeta(item, c));

  const needsName = !!me && !(me.full_name || "").trim();
  const ownerName = name.trim();
  const nameMissing = needsName && ownerName.length < 2;

  const applyExample = (example) => {
    const base = defaultConfigFor(example.research_area);
    const next = { ...base, question: example.question, subtopic: example.subtopic, metrics: example.metrics };
    writeDraft(next);
    setDraft(next);
    setRejection("");
  };

  const startResearch = async () => {
    if (nameMissing) return;
    setStarting(true);
    setRejection("");
    try {
      if (needsName) await db.auth.updateMe({ full_name: ownerName });
      const response = await db.functions.invoke("researchEngine", {
        action: "start",
        owner_name: ownerName || (me && me.full_name) || "",
        config: {
          research_area: draft.research_area,
          subtopic: draft.subtopic,
          question: draft.question,
          metrics: draft.metrics,
          temperature: { min: draft.temperature?.min ?? null, max: draft.temperature?.max ?? null },
          publication_years: draft.publication_years,
          research_types: draft.research_types,
          open_access: draft.open_access,
          depth: draft.depth,
          language,
        },
      });
      const payload = response.data || {};
      if (payload.accepted && payload.project_id) {
        navigate(`/research/${payload.project_id}`);
        return;
      }
      if (payload.rate_limited) {
        setRejection(
          payload.retry_at
            ? t("review.rateLimited", { time: new Date(payload.retry_at).toLocaleString() })
            : payload.message || ""
        );
        return;
      }
      if (payload.sign_in_required) {
        window.location.href = "/login";
        return;
      }
      setRejection(payload.message || t("review.couldNotAccept"));
    } catch (error) {
      setRejection(t("review.startFailed"));
    } finally {
      setStarting(false);
    }
  };

  return (
    <div className="bg-background">
      <main className="mx-auto max-w-3xl px-5 py-8 sm:py-12">
        <p className="text-[11px] uppercase tracking-[0.16em] text-muted-foreground">{t("review.eyebrow")}</p>
        <h1 className="mt-2.5 font-display text-2xl tracking-tight sm:text-3xl">{t("review.title")}</h1>
        <p className="mt-2.5 max-w-2xl text-[13px] leading-relaxed text-muted-foreground">{t("review.body")}</p>

        <div className="mt-6 rounded-2xl border border-border bg-card px-5 py-2 sm:px-6">
          <PlanRow label={t("review.area")} value={areaTitle(draft.research_area, c)} />
          <PlanRow label={t("review.subtopic")} value={subtopicLabel(draft.research_area, draft.subtopic, c)} />
          <PlanRow label={t("review.question")} value={draft.question} />
          <PlanRow label={t("review.metrics")} value={metrics.length ? metrics.join(" · ") : t("common.notSpecified")} />
          <PlanRow label={t("review.temperature")} value={temperatureLabel(draft.temperature, c)} />
          <PlanRow label={t("review.years")} value={`${draft.publication_years.from}–${draft.publication_years.to}`} />
          <PlanRow label={t("review.type")} value={researchTypeLabels(draft.research_types, c).join(" + ")} />
          <PlanRow label={t("review.access")} value={openAccessLabel(draft.open_access, c)} />
          <PlanRow label={t("review.depth")} value={`${depth.title} — ${depth.tagline}`} />
          <PlanRow label={t("review.scope")} value={depth.papers} />
          {ownerName && <PlanRow label={t("review.owner")} value={ownerName} />}
        </div>

        <p className="mt-3 text-[12.5px] leading-relaxed text-muted-foreground">{t("review.note")}</p>

        {rejection && (
          <div className="mt-5 rounded-2xl border border-destructive/25 bg-destructive/5 p-5">
            <p className="flex items-start gap-2 text-[13.5px] leading-relaxed text-foreground">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
              {rejection}
            </p>
            <p className="mt-4 text-[11px] uppercase tracking-[0.14em] text-muted-foreground">{t("review.tryExample")}</p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {examples.slice(0, 3).map((example) => (
                <button
                  key={example.id}
                  type="button"
                  onClick={() => applyExample(example)}
                  className="rounded-full border border-border bg-card px-3.5 py-2 text-[12.5px] transition-colors hover:border-primary/30"
                >
                  {example.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {needsName && (
          <section className="mt-6 rounded-2xl border border-primary/30 bg-primary/[0.04] p-5">
            <p className="flex items-center gap-2 text-[13px] font-medium text-foreground">
              <User className="h-4 w-4 text-primary" />
              {t("review.name.title")}
              <span className="text-destructive">*</span>
            </p>
            <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted-foreground">{t("review.name.hint")}</p>
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder={t("review.name.placeholder")}
              className="mt-3 w-full max-w-sm rounded-xl border border-input bg-background px-4 py-2.5 text-[13.5px] outline-none transition-colors placeholder:text-muted-foreground/70 focus:border-primary/50 focus:ring-2 focus:ring-ring/20"
            />
            {!ownerName && (
              <p className="mt-2 text-[12px] leading-relaxed text-destructive">{t("review.name.required")}</p>
            )}
          </section>
        )}

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
          <button
            type="button"
            onClick={() => navigate("/configure")}
            className="inline-flex items-center justify-center gap-2 rounded-full border border-border bg-card px-5 py-3 text-[13.5px] font-medium transition-colors hover:border-primary/30"
          >
            <ArrowLeft className="h-4 w-4" />
            {t("review.back")}
          </button>
          <button
            type="button"
            onClick={startResearch}
            disabled={starting || nameMissing}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-[13.5px] font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
          >
            <Play className="h-4 w-4" />
            {starting ? t("review.starting") : t("review.start")}
          </button>
        </div>

        <p className="mt-5 text-[12px] leading-relaxed text-muted-foreground">
          {t("review.footer")}{" "}
          <Link to="/projects" className="underline decoration-border underline-offset-4">
            {t("nav.researchLog")}
          </Link>
        </p>
      </main>
    </div>
  );
}