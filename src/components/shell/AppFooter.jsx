import React from "react";
import { Link } from "react-router-dom";
import { ArrowUp, Moon, RotateCcw, Sun } from "lucide-react";
import BrandMark from "@/components/BrandMark";
import { LANGUAGES, useI18n } from "@/lib/i18n";
import { useTheme } from "@/lib/theme";
import { openOnboarding } from "@/lib/onboarding";

export default function AppFooter() {
  const { t, language, setLanguage } = useI18n();
  const { isDark, toggleTheme } = useTheme();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const currentYear = new Date().getFullYear();

  const navLinks = [
    { to: "/", labelKey: "nav.overview" },
    { to: "/configure", labelKey: "nav.newResearch" },
    { to: "/projects", labelKey: "nav.researchLog" },
    { to: "/guide", labelKey: "nav.guide" },
    { to: "/guide/simple", labelKey: "nav.explainGrandma" },
  ];

  const methodologyLinks = [
    { to: "/guide#how", labelKey: "footer.methodology.how" },
    { to: "/guide#labels", labelKey: "footer.methodology.labels" },
    { to: "/guide#charts", labelKey: "footer.methodology.charts" },
    { to: "/guide#faq", labelKey: "footer.methodology.faq" },
  ];

  return (
    <footer className="mt-auto shrink-0 border-t border-border/80 bg-card/60 backdrop-blur-md">
      <div className="mx-auto max-w-6xl px-2 py-6 sm:px-4 sm:py-10">
        {/* Top Grid */}
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          {/* Brand & Mission column (5 cols) */}
          <div className="space-y-4 lg:col-span-5">
            <div className="flex items-center gap-3">
              <Link to="/" className="inline-flex items-center gap-2 transition-opacity hover:opacity-85">
                <BrandMark size={32} />
              </Link>
              <span className="rounded-full border border-primary/20 bg-primary/10 px-2.5 py-0.5 text-[11px] font-medium text-primary">
                Na⁺ Informatics
              </span>
            </div>

            <p className="max-w-sm text-[13px] leading-relaxed text-muted-foreground">
              {t("footer.mission")}
            </p>

            {/* Evidence Classification Badges */}
            <div className="pt-1">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground/80">
                {t("footer.labelsTitle")}
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2 text-[11.5px]">
                <div
                  className="inline-flex items-center gap-1.5 rounded-lg border border-fact/30 bg-fact-soft px-2.5 py-1 font-medium text-fact"
                  title={t("footer.factDesc")}
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-fact" />
                  {t("footer.factLabel")}
                </div>
                <div
                  className="inline-flex items-center gap-1.5 rounded-lg border border-inference/30 bg-inference-soft px-2.5 py-1 font-medium text-inference"
                  title={t("footer.inferenceDesc")}
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-inference" />
                  {t("footer.inferenceLabel")}
                </div>
                <div
                  className="inline-flex items-center gap-1.5 rounded-lg border border-hypothesis/30 bg-hypothesis-soft px-2.5 py-1 font-medium text-hypothesis"
                  title={t("footer.hypothesisDesc")}
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-hypothesis" />
                  {t("footer.hypothesisLabel")}
                </div>
              </div>
            </div>

            {/* Operational status pill */}
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-surface/70 px-3 py-1 text-[11.5px] text-muted-foreground">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
              </span>
              <span>{t("footer.status")}</span>
              <span className="text-muted-foreground/50">·</span>
              <span className="font-mono text-[10.5px] font-medium text-foreground/75">{t("footer.version")}</span>
            </div>
          </div>

          {/* Navigation Column (2 cols) */}
          <div className="space-y-3.5 lg:col-span-2">
            <h4 className="text-[12px] font-semibold uppercase tracking-[0.14em] text-foreground">
              {t("footer.nav")}
            </h4>
            <ul className="space-y-2 text-[13px]">
              {navLinks.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {t(link.labelKey)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Methodology Column (2 cols) */}
          <div className="space-y-3.5 lg:col-span-2">
            <h4 className="text-[12px] font-semibold uppercase tracking-[0.14em] text-foreground">
              {t("footer.methodology")}
            </h4>
            <ul className="space-y-2 text-[13px]">
              {methodologyLinks.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {t(link.labelKey)}
                  </Link>
                </li>
              ))}
              <li>
                <button
                  type="button"
                  onClick={openOnboarding}
                  className="inline-flex items-center gap-1.5 text-left text-muted-foreground transition-colors hover:text-primary"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>{t("footer.methodology.tour")}</span>
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Divider */}
        <div className="mt-12 border-t border-border/70 pt-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <p className="text-[12px] text-muted-foreground">
                {t("footer.copyright", { year: currentYear })}
              </p>
              <p className="text-[11px] text-muted-foreground/75 leading-relaxed max-w-3xl">
                {t("footer.disclaimer")}
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-3">
              <button
                type="button"
                onClick={scrollToTop}
                aria-label={t("footer.backToTop")}
                title={t("footer.backToTop")}
                className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3.5 py-1.5 text-[12px] font-medium text-muted-foreground shadow-sm transition-all hover:border-primary/40 hover:bg-surface hover:text-foreground"
              >
                <span>{t("footer.backToTop")}</span>
                <ArrowUp className="h-3.5 w-3.5 transition-transform hover:-translate-y-0.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
