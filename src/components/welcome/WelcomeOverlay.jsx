import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, X } from "lucide-react";
import BrandMark from "@/components/BrandMark";
import WelcomeLanguageSwitch from "@/components/welcome/WelcomeLanguageSwitch";
import { isWelcomePending, markWelcomeSeen } from "@/lib/welcome";
import { useI18n } from "@/lib/i18n";

/** First open on this device: what SoBRA does, sign up, or browse as a visitor. */
export default function WelcomeOverlay() {
  const navigate = useNavigate();
  const { t } = useI18n();
  const [visible, setVisible] = useState(() => isWelcomePending());

  const dismiss = () => {
    setVisible(false);
    markWelcomeSeen();
  };

  useEffect(() => {
    if (!visible) return undefined;
    const onKey = (event) => {
      if (event.key === "Escape") dismiss();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      className="dark fixed inset-0 z-[110] flex items-center justify-center overflow-y-auto p-4 text-foreground"
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcome-title"
      style={{ backgroundColor: "hsl(var(--background))", backgroundImage: "radial-gradient(125% 90% at 50% -10%, hsl(184 58% 16% / 0.85), hsl(var(--background)) 65%)" }}
    >
      <div className="animate-fade-up relative w-full max-w-lg rounded-3xl border border-primary/25 bg-card p-6 shadow-2xl ring-1 ring-primary/15 sm:p-7">
        <button
          type="button"
          onClick={dismiss}
          aria-label={t("welcome.close")}
          title={t("welcome.close")}
          className="absolute right-4 top-4 inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-surface hover:text-foreground"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-center">
          <BrandMark size={36} />
        </div>

        <p className="mt-5 text-[11px] uppercase tracking-[0.16em] text-muted-foreground">{t("welcome.eyebrow")}</p>
        <h2 id="welcome-title" className="mt-2 font-display text-xl leading-snug tracking-tight text-balance sm:text-2xl">
          {t("welcome.title")}
        </h2>
        <p className="mt-3 text-[13.5px] leading-relaxed text-muted-foreground">{t("welcome.body")}</p>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-surface/60 px-3.5 py-3">
          <span className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">{t("welcome.language")}</span>
          <WelcomeLanguageSwitch />
        </div>

        <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <button
            type="button"
            onClick={() => {
              dismiss();
              navigate("/register");
            }}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 text-[13.5px] font-medium text-primary-foreground transition-opacity hover:opacity-90"
          >
            {t("welcome.signUp")}
            <ArrowRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={dismiss}
            className="inline-flex flex-1 items-center justify-center rounded-full border border-border bg-card px-5 py-3 text-[13.5px] font-medium transition-colors hover:border-primary/30 hover:bg-surface"
          >
            {t("welcome.visitor")}
          </button>
        </div>

        <p className="mt-3 text-[12px] leading-relaxed text-muted-foreground">{t("welcome.visitorNote")}</p>
      </div>
    </div>
  );
}