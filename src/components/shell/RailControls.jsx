import React from "react";
import { Check, Languages, Moon, Sun } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { LANGUAGES, useI18n } from "@/lib/i18n";
import { useTheme } from "@/lib/theme";

/** Theme and language, sitting directly on the rail instead of inside the profile menu. */
export default function RailControls({ collapsed = false, onNavigate }) {
  const { t, language, setLanguage } = useI18n();
  const { isDark, toggleTheme } = useTheme();
  const current = LANGUAGES.find((item) => item.id === language) || LANGUAGES[0];

  const buttonClass = `inline-flex h-9 items-center justify-center gap-2 rounded-xl border border-border bg-card/60 text-muted-foreground transition-colors hover:border-primary/25 hover:text-foreground ${
    collapsed ? "w-9" : "px-2.5"
  }`;
  const themeTitle = t(isDark ? "nav.themeToLight" : "nav.themeToDark");

  return (
    <div className={`flex gap-2 ${collapsed ? "flex-col items-center" : "items-center"}`}>
      <button type="button" onClick={toggleTheme} title={themeTitle} aria-label={themeTitle} className={buttonClass}>
        {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
      </button>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button type="button" title={t("nav.language")} aria-label={t("nav.language")} className={buttonClass}>
            <Languages className="h-4 w-4" />
            {!collapsed && <span className="font-medium">{current.short}</span>}
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" side="top" className="w-40">
          {LANGUAGES.map((item) => (
            <DropdownMenuItem key={item.id} onSelect={() => setLanguage(item.id)} className="cursor-pointer">
              {item.name}
              {language === item.id && <Check className="ml-auto h-4 w-4" />}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}