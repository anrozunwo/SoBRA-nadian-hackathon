const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, X } from "lucide-react";

import BrandMark from "@/components/BrandMark";
import StepConfigure from "@/components/onboarding/StepConfigure";
import StepEvidence from "@/components/onboarding/StepEvidence";
import StepPipeline from "@/components/onboarding/StepPipeline";
import StepReport from "@/components/onboarding/StepReport";
import StepWelcome from "@/components/onboarding/StepWelcome";
import { useAuth } from "@/lib/AuthContext";
import { EXAMPLE_QUESTIONS, defaultConfigFor } from "@/lib/researchConfig";
import { writeDraft } from "@/lib/researchDraft";
import { isOnboardingPending, markOnboardingSeen, onOnboardingOpen } from "@/lib/onboarding";
import { useI18n } from "@/lib/i18n";

const STEPS = ["welcome", "pipeline", "evidence", "configure", "report"];

/** First-run tour. Appears once per account, replayable from Settings or the guide. */
export default function OnboardingFlow() {
  const navigate = useNavigate();
  const { t } = useI18n();
  const { user, checkUserAuth } = useAuth();
  const [visible, setVisible] = useState(false);
  const [index, setIndex] = useState(0);
  const [areaId, setAreaId] = useState("anode_materials");
  const [exampleId, setExampleId] = useState("");

  useEffect(() => {
    if (user && isOnboardingPending(user)) setVisible(true);
  }, [user]);

  useEffect(() => onOnboardingOpen(() => {
    setIndex(0);
    setVisible(true);
  }), []);

  useEffect(() => {
    if (!visible) return undefined;
    const onKey = (event) => {
      if (event.key === "Escape") setVisible(false);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [visible]);

  const close = async (destination) => {
    setVisible(false);
    markOnboardingSeen();
    if (user) {
      try {
        await db.auth.updateMe({
          onboarding_completed: true,
          onboarding_completed_at: new Date().toISOString(),
        });
        await checkUserAuth();
      } catch (error) {
        // the local flag already keeps the tour from reappearing
      }
    }
    if (destination) navigate(destination);
  };

  const startFirstResearch = () => {
    const example = EXAMPLE_QUESTIONS.find((item) => item.id === exampleId);
    const base = defaultConfigFor(areaId);
    writeDraft(
      example
        ? { ...base, question: example.question, subtopic: example.subtopic, metrics: example.metrics }
        : base
    );
    close("/configure");
  };

  if (!visible) return null;

  const step = STEPS[index];
  const isLast = index === STEPS.length - 1;

  return (
    <div
      className="fixed inset-0 z-[100] flex flex-col text-foreground"
      role="dialog"
      aria-modal="true"
      style={{ backgroundColor: "hsl(var(--background))", backgroundImage: "radial-gradient(120% 80% at 50% -10%, hsl(184 58% 16% / 0.85), hsl(var(--background)) 60%)" }}
    >
      <header className="flex h-16 shrink-0 items-center justify-between gap-3 border-b border-border px-4 sm:px-6">
        <div className="flex items-center">
          <BrandMark size={30} />
        </div>
        <div className="flex items-center gap-3">
          <span className="num text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
            {t("onboarding.counter", { step: index + 1, total: STEPS.length })}
          </span>
          <button
            type="button"
            onClick={() => close()}
            aria-label={t("onboarding.close")}
            title={t("onboarding.close")}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-surface hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-3xl px-5 py-7 sm:py-10">
          <p className="text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
            {t("onboarding.eyebrow")} · {t(`onboarding.step.${step}`)}
          </p>
          <div className="mt-4">
            {step === "welcome" && <StepWelcome />}
            {step === "pipeline" && <StepPipeline />}
            {step === "evidence" && <StepEvidence />}
            {step === "configure" && (
              <StepConfigure
                areaId={areaId}
                onAreaChange={(id) => {
                  setAreaId(id);
                  setExampleId("");
                }}
                exampleId={exampleId}
                onExampleChange={setExampleId}
              />
            )}
            {step === "report" && <StepReport />}
          </div>
        </div>
      </div>

      <footer className="shrink-0 border-t border-border bg-background/95 px-4 py-3 sm:px-6">
        <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5">
            {STEPS.map((item, dotIndex) => (
              <span
                key={item}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  dotIndex === index ? "w-6 bg-primary" : "w-1.5 bg-border"
                }`}
              />
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {index > 0 && (
              <button
                type="button"
                onClick={() => setIndex((current) => current - 1)}
                className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-4 py-2.5 text-[13px] font-medium transition-colors hover:border-primary/30"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                {t("onboarding.back")}
              </button>
            )}
            {!isLast && (
              <button
                type="button"
                onClick={() => close()}
                className="px-2 text-[12.5px] text-muted-foreground transition-colors hover:text-foreground"
              >
                {t("onboarding.skip")}
              </button>
            )}
            {isLast ? (
              <>
                <Link
                  to="/guide"
                  onClick={() => close()}
                  className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2.5 text-[13px] font-medium transition-colors hover:border-primary/30"
                >
                  {t("onboarding.guide")}
                </Link>
                <button
                  type="button"
                  onClick={startFirstResearch}
                  className="inline-flex items-center gap-1.5 rounded-full bg-primary px-5 py-2.5 text-[13px] font-medium text-primary-foreground transition-opacity hover:opacity-90"
                >
                  {t("onboarding.finish")}
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setIndex((current) => current + 1)}
                className="inline-flex items-center gap-1.5 rounded-full bg-primary px-5 py-2.5 text-[13px] font-medium text-primary-foreground transition-opacity hover:opacity-90"
              >
                {t("onboarding.next")}
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
}