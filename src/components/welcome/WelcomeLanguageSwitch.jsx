import React from "react";
import { LANGUAGES, useI18n } from "@/lib/i18n";

/** English / 简体中文 switch, sitting on the welcome overlay. */
export default function WelcomeLanguageSwitch() {
  const { language, setLanguage } = useI18n();

  return (
    <div className="inline-flex rounded-full border border-border bg-card p-0.5">
      {LANGUAGES.map((item) => {
        const active = item.id === language;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => setLanguage(item.id)}
            aria-pressed={active}
            title={item.name}
            className={`rounded-full px-3 py-1.5 text-[12px] transition-colors ${
              active
                ? "bg-primary font-medium text-primary-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {item.short}
          </button>
        );
      })}
    </div>
  );
}