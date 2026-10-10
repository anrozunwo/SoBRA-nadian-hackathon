import React from "react";
import { Languages, Moon, Sun } from "lucide-react";
import BrandMark from "@/components/BrandMark";
import { LANGUAGES, useI18n } from "@/lib/i18n";
import { useTheme } from "@/lib/theme";

/** Step 1: what SoBRA is, plus the two settings worth choosing up front. */
export default function StepWelcome() {
  const { t, language, setLanguage } = useI18n();
  const { isDark, setTheme } = useTheme();

  const cards = [
    { title: t("onboarding.welcome.c1.title"), body: t("onboarding.welcome.c1.body") },
    { title: t("onboarding.welcome.c2.title"), body: t("onboarding.welcome.c2.body") },
    { title: t("onboarding.welcome.c3.title"), body: t("onboarding.welcome.c3.body") },
  ];

  return (
    <div>
      <div className="flex items-center gap-3">
        <BrandMark size={46} />
        <h2 className="font-display text-2xl tracking-tight">{t("onboarding.welcome.title")}</h2>
      </div>
      <p className="mt-3.5 text-[13.5px] leading-relaxed text-muted-foreground">
        {t("onboarding.welcome.body")}
      </p>

      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        {cards.map((card, index) => (
          <article key={card.title} className="rounded-2xl border border-border bg-card p-4">
            <span className="num text-[10.5px] uppercase tracking-[0.14em] text-muted-foreground">
              {index + 1}
            </span>
            <h3 className="mt-2 text-[13.5px] font-medium tracking-tight">{card.title}</h3>
            <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted-foreground">{card.body}</p>
          </article>
        ))}
      </div>

      <div className="mt-5 rounded-2xl border border-border bg-surface/50 p-4">
        <p className="text-[10.5px] uppercase tracking-[0.14em] text-muted-foreground">
          {t("onboarding.welcome.setupTitle")}
        </p>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-[12.5px] text-muted-foreground">
            <Languages className="h-3.5 w-3.5" />
            {t("settings.language.title")}
          </span>
          {LANGUAGES.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setLanguage(item.id)}
              aria-pressed={language === item.id}
              className={`rounded-full border px-3.5 py-1.5 text-[12.5px] transition-colors ${
                language === item.id
                  ? "border-primary/30 bg-primary/10 font-medium text-primary"
                  : "border-border bg-card text-muted-foreground hover:border-primary/25"
              }`}
            >
              {item.name}
            </button>
          ))}
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-[12.5px] text-muted-foreground">
            {isDark ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
            {t("settings.appearance.title")}
          </span>
          <button
            type="button"
            onClick={() => setTheme("light")}
            aria-pressed={!isDark}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[12.5px] transition-colors ${
              !isDark ? "border-primary/30 bg-primary/10 font-medium text-primary" : "border-border bg-card text-muted-foreground"
            }`}
          >
            <Sun className="h-3.5 w-3.5" />
            {t("settings.appearance.light")}
          </button>
          <button
            type="button"
            onClick={() => setTheme("dark")}
            aria-pressed={isDark}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[12.5px] transition-colors ${
              isDark ? "border-primary/30 bg-primary/10 font-medium text-primary" : "border-border bg-card text-muted-foreground"
            }`}
          >
            <Moon className="h-3.5 w-3.5" />
            {t("settings.appearance.dark")}
          </button>
        </div>

        <p className="mt-3 text-[11.5px] leading-relaxed text-muted-foreground">{t("onboarding.welcome.note")}</p>
      </div>
    </div>
  );
}