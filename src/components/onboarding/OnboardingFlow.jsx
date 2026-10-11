import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, KeyRound, Loader2, X } from "lucide-react";
import BrandMark from "@/components/BrandMark";
import AppFooter from "@/components/shell/AppFooter";
import StepConfigure from "@/components/onboarding/StepConfigure";
import StepEvidence from "@/components/onboarding/StepEvidence";
import StepPipeline from "@/components/onboarding/StepPipeline";
import StepReport from "@/components/onboarding/StepReport";
import StepWelcome from "@/components/onboarding/StepWelcome";
import { useAuth } from "@/lib/AuthContext";
import { useLock } from "@/lib/lock";
import { EXAMPLE_QUESTIONS, defaultConfigFor } from "@/lib/researchConfig";
import { writeDraft } from "@/lib/researchDraft";
import { isOnboardingPending, markOnboardingSeen, onOnboardingOpen } from "@/lib/onboarding";
import { useI18n } from "@/lib/i18n";

const STEPS = ["welcome", "pipeline", "evidence", "configure", "report"];

/** First-run tour, unguarded by the lock; the passcode is collected at the end. */
export default function OnboardingFlow() {
  const navigate = useNavigate();
  const { t } = useI18n();
  const { user } = useAuth();
  const { unlock, verifying } = useLock();
  const [visible, setVisible] = useState(false);
  const [index, setIndex] = useState(0);
  const [areaId, setAreaId] = useState("anode_materials");
  const [exampleId, setExampleId] = useState("");
  const [passcode, setPasscode] = useState("");
  const [passcodeErr, setPasscodeErr] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const scrollRef = useRef(null);

  // Derived — placed here so the Escape keydown closure captures current values.
  const isLastStep = index === STEPS.length - 1;
  // Navigation away from the last step is only allowed once the passcode has been verified.
  const lastStepLocked = isLastStep && !unlocked;

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [index]);

  useEffect(() => {
    if (isOnboardingPending(user)) setVisible(true);
  }, [user]);

  useEffect(() => onOnboardingOpen(() => {
    setIndex(0);
    setVisible(true);
  }), []);

  useEffect(() => {
    if (!visible) return undefined;
    const onKey = (event) => {
      if (event.key === "Escape" && !isLastStep) setVisible(false);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [visible, isLastStep]);

  const close = (destination) => {
    setVisible(false);
    markOnboardingSeen();
    if (destination) navigate(destination);
  };

  const handleFooterNavigate = (event) => {
    if (lastStepLocked) {
      if (event) event.preventDefault();
      return;
    }
    close();
  };

  const finishWithPasscode = async () => {
    setPasscodeErr("");
    const ok = await unlock(passcode.trim());
    if (!ok) {
      setPasscodeErr(t("onboarding.passcodeWrong"));
      return;
    }
    setUnlocked(true);
    const example = EXAMPLE_QUESTIONS.find((item) => item.id === exampleId);
    const base = defaultConfigFor(areaId);
    writeDraft(
      example
        ? { ...base, question: example.question, subtopic: example.subtopic, metrics: example.metrics }
        : base
    );
    close("/");
  };

  if (!visible) return null;

  const step = STEPS[index];
  const isLast = isLastStep;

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
            onClick={() => !lastStepLocked && close()}
            aria-label={t("onboarding.close")}
            title={lastStepLocked ? t("onboarding.passcodeRequired") : t("onboarding.close")}
            disabled={lastStepLocked}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-surface hover:text-foreground disabled:cursor-not-allowed disabled:opacity-30"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </header>

      <div ref={scrollRef} className="flex-1 overflow-y-auto">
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

          {isLast && (
            <div className="mt-6 rounded-2xl border border-primary/30 bg-primary/[0.04] p-5">
              <p className="flex items-center gap-2 text-[13.5px] font-medium text-foreground">
                <KeyRound className="h-4 w-4 text-primary" />
                {t("onboarding.sayTheWord")}
              </p>
              <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted-foreground">{t("onboarding.passcodeHint")}</p>
              <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                <input
                  type="password"
                  value={passcode}
                  onChange={(event) => setPasscode(event.target.value)}
                  placeholder={t("lock.placeholder")}
                  autoComplete="off"
                  className="w-full max-w-sm rounded-xl border border-input bg-background px-4 py-2.5 text-[14px] outline-none transition-colors focus:border-primary/50 focus:ring-2 focus:ring-ring/20"
                  onKeyDown={(event) => {
                    if (event.key === "Enter") finishWithPasscode();
                  }}
                />
                <button
                  type="button"
                  onClick={finishWithPasscode}
                  disabled={verifying || !passcode.trim()}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-5 py-2.5 text-[13px] font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
                >
                  {verifying ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ArrowRight className="h-3.5 w-3.5" />}
                  {t("onboarding.enter")}
                </button>
              </div>
              {passcodeErr && <p className="mt-2 text-[12px] text-destructive">{passcodeErr}</p>}
            </div>
          )}
        </div>
      </div>

      <footer className="shrink-0 border-t border-border bg-background/95 px-4 py-3 sm:px-6">
        <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5">
            {STEPS.map((item, dotIndex) => (
              <span
                key={item}
                className={`h-1.5 rounded-full transition-all duration-300 ${dotIndex === index ? "w-6 bg-primary" : "w-1.5 bg-border"
                  }`}
              />
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {index > 0 && (
              <button
                type="button"
                onClick={() => {
                  setPasscodeErr("");
                  setUnlocked(false);
                  setIndex((current) => current - 1);
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-4 py-2.5 text-[13px] font-medium transition-colors hover:border-primary/30"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                {t("onboarding.back")}
              </button>
            )}
            {!isLast && (
              <button type="button" onClick={() => close()} className="px-2 text-[12.5px] text-muted-foreground transition-colors hover:text-foreground">
                {t("onboarding.skip")}
              </button>
            )}
            {isLast ? (
              <button
                type="button"
                disabled={lastStepLocked}
                onClick={() => { navigate("/guide"); close(); }}
                title={lastStepLocked ? t("onboarding.passcodeRequired") : undefined}
                className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2.5 text-[13px] font-medium transition-colors hover:border-primary/30 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {t("onboarding.guide")}
              </button>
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

      <AppFooter containerClassName="max-w-3xl" onNavigate={handleFooterNavigate} />
    </div>
  );
}