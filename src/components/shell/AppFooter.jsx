import React from "react";
import { Link } from "react-router-dom";
import { ArrowUp, BookOpen, RotateCcw } from "lucide-react";
import BrandMark from "@/components/BrandMark";
import { useI18n } from "@/lib/i18n";
import { openOnboarding } from "@/lib/onboarding";

export default function AppFooter({ className = "", containerClassName = "max-w-7xl", onNavigate } = {}) {
  const { t } = useI18n();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    const modalScroll = document.querySelector('[role="dialog"] .overflow-y-auto');
    if (modalScroll) {
      modalScroll.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const currentYear = new Date().getFullYear();

  return (
    <footer className={`mt-auto shrink-0 border-t border-border/60 bg-card/50 backdrop-blur-md ${className}`}>
      <div className={`mx-auto flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 text-[12px] sm:px-6 sm:py-3 ${containerClassName}`}>
        {/* Brand & Status */}
        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 text-muted-foreground">
          <Link
            to="/"
            onClick={onNavigate}
            className="inline-flex items-center gap-2 font-medium text-foreground transition-opacity hover:opacity-80"
          >
            <BrandMark size={20} />
            <span className="font-semibold tracking-tight">SoBRA</span>
          </Link>

          <span className="text-muted-foreground/40 hidden sm:inline">·</span>

          <span className="text-[11.5px] text-muted-foreground/80 hidden sm:inline">
            © {currentYear}
          </span>

          <div className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-border/60 bg-surface/60 px-2 py-0.5 text-[11px] text-muted-foreground">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
            </span>
            <span>{t("footer.status")}</span>
          </div>
        </div>

        {/* Meaningful Action Buttons */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <Link
            to="/guide"
            onClick={onNavigate}
            className="inline-flex items-center gap-1.5 rounded-lg border border-transparent px-2.5 py-1 text-[12px] font-medium text-muted-foreground transition-colors hover:border-border/60 hover:bg-surface hover:text-foreground"
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span>{t("nav.guide")}</span>
          </Link>

          <button
            type="button"
            onClick={openOnboarding}
            title={t("footer.methodology.tour")}
            className="inline-flex items-center gap-1.5 rounded-lg border border-transparent px-2.5 py-1 text-[12px] font-medium text-muted-foreground transition-colors hover:border-border/60 hover:bg-surface hover:text-foreground"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{t("footer.methodology.tour")}</span>
          </button>

          <div className="mx-1 h-3.5 w-px bg-border/60" />

          <button
            type="button"
            onClick={scrollToTop}
            aria-label={t("footer.backToTop")}
            title={t("footer.backToTop")}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border/60 bg-surface/50 px-2.5 py-1 text-[12px] font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:bg-surface hover:text-foreground"
          >
            <ArrowUp className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{t("footer.backToTop")}</span>
          </button>
        </div>
      </div>
    </footer>
  );
}

