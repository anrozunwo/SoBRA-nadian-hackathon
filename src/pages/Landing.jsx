import React, { useRef, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, ChevronDown, Microscope, Play, ShieldCheck } from "lucide-react";
import BrandMark from "@/components/BrandMark";
import AreaCard from "@/components/landing/AreaCard";
import { RESEARCH_AREAS, EXAMPLE_QUESTIONS, defaultConfigFor, exampleMeta } from "@/lib/researchConfig";
import { writeDraft } from "@/lib/researchDraft";
import { useI18n } from "@/lib/i18n";

const PIPELINE_STAGES = [
  "stage.scope",
  "stage.queries",
  "stage.literature",
  "stage.dedup",
  "stage.extract",
  "stage.analyze",
  "stage.gaps",
  "stage.hypotheses",
];

export default function Landing() {
  const navigate = useNavigate();
  const { t, c } = useI18n();
  const examplesRef = useRef(null);

  const examples = useMemo(() => {
    return RESEARCH_AREAS.map((area) =>
      EXAMPLE_QUESTIONS.find((item) => item.research_area === area.id)
    )
      .filter(Boolean)
      .map((item) => exampleMeta(item, c));
  }, [c]);

  const startFromArea = (areaId) => {
    writeDraft(defaultConfigFor(areaId));
    navigate("/configure");
  };

  const startFromExample = (example) => {
    const base = defaultConfigFor(example.research_area);
    writeDraft({
      ...base,
      question: example.question,
      subtopic: example.subtopic,
      metrics: example.metrics,
    });
    navigate("/configure");
  };

  return (
    <div className="bg-background">
      <section className="relative overflow-hidden border-b border-border">
        <div className="absolute inset-0 lab-grid opacity-[0.35]" />
        <div
          className="absolute inset-0"
          style={{ background: "radial-gradient(120% 80% at 15% 0%, hsl(var(--background)) 20%, transparent 70%)" }}
        />
        <div className="relative mx-auto grid max-w-6xl gap-10 px-5 py-12 lg:grid-cols-[1.1fr_0.9fr] lg:py-16">
          <div className="animate-fade-up">
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card/70 px-3 py-1.5 text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
              <Microscope className="h-3.5 w-3.5 text-primary" />
              {t("landing.badge")}
            </div>

            <div className="mt-6">
              <BrandMark size={54} />
            </div>

            <h1 className="mt-5 max-w-2xl font-display text-[26px] leading-[1.2] tracking-tight text-balance sm:text-[34px]">
              {t("landing.title")}
            </h1>
            <p className="mt-4 max-w-xl text-[14.5px] leading-relaxed text-muted-foreground">
              {t("landing.body")}
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={() => navigate("/configure")}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-[14px] font-medium text-primary-foreground shadow-sm transition-opacity hover:opacity-90"
              >
                {t("landing.ctaStart")}
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => examplesRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-border bg-card px-6 py-3 text-[14px] font-medium transition-colors hover:border-primary/30 hover:bg-surface"
              >
                {t("landing.ctaExample")}
              </button>
            </div>

            <p className="mt-5 flex items-start gap-2 text-[12.5px] leading-relaxed text-muted-foreground">
              <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
              {t("landing.focusedNote")}
            </p>
          </div>

          <div className="animate-fade-up rounded-3xl border border-border bg-card p-5 shadow-sm lg:mt-4">
            <p className="text-[11px] uppercase tracking-[0.16em] text-muted-foreground">{t("landing.pipelineEyebrow")}</p>
            <p className="mt-3 text-[13px] leading-relaxed text-muted-foreground">{t("landing.pipelineBody")}</p>

            <details className="group mt-5">
              <summary className="flex cursor-pointer items-center gap-1.5 text-[12.5px] font-medium text-primary/90">
                <ChevronDown className="h-3.5 w-3.5 transition-transform group-open:rotate-180" />
                <span className="group-open:hidden">{t("landing.pipelineShow", { count: PIPELINE_STAGES.length })}</span>
                <span className="hidden group-open:inline">{t("landing.pipelineHide")}</span>
              </summary>
              <ol className="mt-4 space-y-2">
                {PIPELINE_STAGES.map((key, index) => (
                  <li key={key} className="flex items-center gap-3 text-[12.5px]">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-surface text-[10.5px] font-medium text-muted-foreground num">
                      {index + 1}
                    </span>
                    <span className="text-foreground/85">{t(key)}</span>
                  </li>
                ))}
              </ol>
            </details>

            <div className="mt-5 rounded-2xl bg-surface p-3.5 text-[12px] leading-relaxed text-muted-foreground">
              {t("landing.offlineNote")}
            </div>
          </div>
        </div>
      </section>

      <section aria-label="Product Demo" className="border-b border-border bg-card/30 py-10 lg:py-12">
        <div className="mx-auto max-w-6xl px-5">
          <div className="mx-auto max-w-2xl text-center">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
              <Play className="h-3 w-3 text-primary" />
              {t("landing.videoBadge")}
            </div>
            <h2 className="mt-3 font-display text-xl tracking-tight sm:text-2xl">
              {t("landing.videoTitle")}
            </h2>
            <p className="mt-2 text-[13.5px] leading-relaxed text-muted-foreground">
              {t("landing.videoBody")}
            </p>
          </div>

          <div className="mt-8 flex flex-col items-center">
            <div className="relative w-full max-w-[700px] overflow-hidden rounded-[10px] border border-border bg-card shadow-md transition-shadow hover:shadow-lg">
              <div className="relative aspect-[7/4] w-full">
                <iframe
                  width="700px"
                  height="400px"
                  src="https://embed.app.guidde.com/playbooks/2WQyux154Lj2zAQQDkwuCo?mode=videoOnly"
                  title="Explore Data Analysis and Research Management in Guidde Demo"
                  frameBorder="0"
                  referrerPolicy="unsafe-url"
                  allowFullScreen={true}
                  allow="clipboard-write"
                  sandbox="allow-popups allow-popups-to-escape-sandbox allow-scripts allow-forms allow-same-origin allow-presentation"
                  style={{ borderRadius: "10px" }}
                  className="absolute inset-0 h-full w-full"
                />
              </div>
            </div>

            <div style={{ display: "none" }}>
              <p>00:00: Welcome to use SoBra. </p>
              <p>00:02: Open the website, and your can adjust interface language.</p>
              <p>00:06: Select the light theme  adjust the visual appearance.</p>
              <p>00:10: Continue to the next stage.</p>
              <p>00:12: Discover section to begin exploring.</p>
              <p>00:15: Continue to analysis and configurations.</p>
              <p>00:19: Examine proposed scientific direction, and innovative hypotheses.</p>
              <p>00:24: Proceed to the next phase.</p>
              <p>00:27: Explore low-temperature performance metrics to understand how materials behave under</p>
              <p>00:31: cold conditions.</p>
              <p>00:33: Now complete the setup and onboarding.</p>
              <p>00:37: Input the passcode to gain access to the site.</p>
              <p>00:40: Click Enter button. </p>
              <p>00:42: Check out the 'Explain to Grandma' page first.</p>
              <p>00:46: Navigate to the research records section to review documented studies and analyses.</p>
              <p>00:52: Check out all past search papers and report.</p>
              <p>00:55: Initiate a new research with the New Research button.</p>
              <p>00:59: Enjoy research!</p>
              <p>01:00: This is SoBRA.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-border bg-card/50">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-4 px-5 py-6 sm:grid-cols-4">
          {[
            { n: "8", label: t("landing.stats.areas") },
            { n: "3", label: t("landing.stats.providers") },
            { n: "3", label: t("landing.stats.labels") },
            { n: "100%", label: t("landing.stats.sourced") },
          ].map((s) => (
            <div key={s.label} className="text-center sm:text-left">
              <p className="font-display text-2xl tracking-tight text-primary num">{s.n}</p>
              <p className="mt-1 text-[11.5px] leading-snug text-muted-foreground">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-xl tracking-tight sm:text-2xl">{t("landing.areasTitle")}</h2>
            <p className="mt-2 max-w-xl text-[13px] leading-relaxed text-muted-foreground">{t("landing.areasBody")}</p>
          </div>
        </div>
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {RESEARCH_AREAS.map((area) => (
            <AreaCard key={area.id} area={area} onSelect={startFromArea} />
          ))}
        </div>
      </section>

      <section ref={examplesRef} id="examples" className="border-y border-border bg-surface/50">
        <div className="mx-auto max-w-6xl px-5 py-10">
          <h2 className="font-display text-xl tracking-tight sm:text-2xl">{t("landing.examplesTitle")}</h2>
          <p className="mt-2 max-w-2xl text-[13px] leading-relaxed text-muted-foreground">{t("landing.examplesBody")}</p>
          <div className="mt-6 grid gap-2.5 lg:grid-cols-3">
            {examples.map((example) => (
              <button
                key={example.id}
                type="button"
                onClick={() => startFromExample(example)}
                className="group flex items-start gap-3 rounded-2xl border border-border bg-card p-4 text-left transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md"
              >
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-accent text-[10.5px] font-semibold text-accent-foreground">
                  {example.label.slice(0, 2)}
                </span>
                <span className="flex-1">
                  <span className="block text-[13px] leading-snug text-foreground">{example.question}</span>
                  <span className="mt-1.5 block text-[10.5px] uppercase tracking-wider text-muted-foreground">
                    {example.label}
                  </span>
                </span>
                <ArrowRight className="mt-1 h-3.5 w-3.5 shrink-0 text-muted-foreground/50 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:text-primary" />
              </button>
            ))}
          </div>
        </div>
      </section>

      <section aria-label="Evidence principle" className="mx-auto max-w-6xl px-5 py-8">
        <div className="rounded-2xl border border-border bg-card p-5">
          <p className="text-[11px] uppercase tracking-[0.16em] text-muted-foreground">{t("landing.evidenceTitle")}</p>
          <p className="mt-2.5 max-w-4xl text-[12.5px] leading-relaxed text-muted-foreground">
            {t("landing.evidenceBody")}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 pb-14">
        <div className="overflow-hidden rounded-3xl border border-primary/25 bg-primary text-primary-foreground">
          <div className="grid gap-6 p-8 sm:p-10 lg:grid-cols-[1.4fr_0.6fr] lg:items-center">
            <div>
              <h2 className="font-display text-2xl tracking-tight sm:text-3xl">{t("landing.ctaTitle")}</h2>
              <p className="mt-3 max-w-xl text-[13.5px] leading-relaxed text-primary-foreground/85">{t("landing.ctaBody")}</p>
            </div>
            <div className="flex lg:justify-end">
              <button
                type="button"
                onClick={() => navigate("/configure")}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-primary-foreground px-6 py-3 text-[14px] font-semibold text-primary transition-opacity hover:opacity-90"
              >
                {t("landing.ctaStart")}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}