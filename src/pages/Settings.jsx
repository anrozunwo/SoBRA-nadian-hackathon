import React from "react";
import { Link } from "react-router-dom";
import { BookOpen, LogIn, LogOut, Moon, RotateCcw, Sun } from "lucide-react";
import { signOutAndReturn } from "@/components/shell/UserMenu";
import PasswordPanel from "@/components/settings/PasswordPanel";
import { useAuth } from "@/lib/AuthContext";
import { LANGUAGES, useI18n } from "@/lib/i18n";
import { openOnboarding } from "@/lib/onboarding";
import { useTheme } from "@/lib/theme";

function Panel({ title, hint, children }) {
  return (
    <section className="rounded-2xl border border-border bg-card p-5">
      <h2 className="text-[14px] font-medium text-foreground">{title}</h2>
      {hint && <p className="mt-1 text-[12.5px] leading-relaxed text-muted-foreground">{hint}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

function Choice({ active, onClick, icon: Icon, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-[12.5px] transition-colors ${
        active
          ? "border-primary/30 bg-primary/10 font-medium text-primary"
          : "border-border text-muted-foreground hover:border-primary/25 hover:text-foreground"
      }`}
    >
      {Icon && <Icon className="h-3.5 w-3.5" />}
      {children}
    </button>
  );
}

function Fact({ label, value }) {
  return (
    <div>
      <dt className="text-[10.5px] uppercase tracking-wider text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 text-[13px] text-foreground">{value}</dd>
    </div>
  );
}

export default function Settings() {
  const { t, language, setLanguage } = useI18n();
  const { isDark, setTheme } = useTheme();
  const { user, logout } = useAuth();

  return (
    <div className="mx-auto max-w-3xl px-5 py-8 sm:py-12">
      <p className="text-[11px] uppercase tracking-[0.16em] text-muted-foreground">{t("settings.eyebrow")}</p>
      <h1 className="mt-2.5 font-display text-2xl tracking-tight sm:text-3xl">{t("settings.title")}</h1>
      <p className="mt-2.5 text-[13.5px] leading-relaxed text-muted-foreground">{t("settings.body")}</p>

      <div className="mt-7 space-y-3.5">
        <Panel title={t("settings.account.title")} hint={t("settings.account.hint")}>
          {user ? (
            <dl className="grid gap-4 sm:grid-cols-3">
              <Fact label={t("settings.account.name")} value={user.full_name || "—"} />
              <Fact label={t("settings.account.email")} value={user.email} />
              <Fact
                label={t("settings.account.role")}
                value={user.role === "admin" ? t("settings.account.admin") : t("settings.account.member")}
              />
            </dl>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-[12.5px] text-muted-foreground">{t("settings.account.signedOut")}</p>
              <Link
                to="/login"
                className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-[12.5px] font-medium text-primary-foreground"
              >
                <LogIn className="h-3.5 w-3.5" />
                {t("user.signIn")}
              </Link>
            </div>
          )}
        </Panel>

        {user && (
          <Panel title={t("settings.password.title")} hint={t("settings.password.hintNew")}>
            <PasswordPanel user={user} />
          </Panel>
        )}

        <Panel title={t("settings.guide.title")} hint={t("settings.guide.hint")}>
          <div className="flex flex-wrap gap-2">
            <Link
              to="/guide"
              className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-[12.5px] font-medium text-primary-foreground transition-opacity hover:opacity-90"
            >
              <BookOpen className="h-3.5 w-3.5" />
              {t("settings.guide.open")}
            </Link>
            <button
              type="button"
              onClick={openOnboarding}
              className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-4 py-2 text-[12.5px] font-medium transition-colors hover:border-primary/30"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {t("settings.guide.replay")}
            </button>
          </div>
        </Panel>

        <Panel title={t("settings.appearance.title")} hint={t("settings.appearance.hint")}>
          <div className="flex flex-wrap gap-2">
            <Choice active={!isDark} onClick={() => setTheme("light")} icon={Sun}>
              {t("settings.appearance.light")}
            </Choice>
            <Choice active={isDark} onClick={() => setTheme("dark")} icon={Moon}>
              {t("settings.appearance.dark")}
            </Choice>
          </div>
        </Panel>

        <Panel title={t("settings.language.title")} hint={t("settings.language.hint")}>
          <div className="flex flex-wrap gap-2">
            {LANGUAGES.map((item) => (
              <Choice key={item.id} active={language === item.id} onClick={() => setLanguage(item.id)}>
                {item.name}
              </Choice>
            ))}
          </div>
        </Panel>

        {user && (
          <Panel title={t("settings.session.title")} hint={t("settings.session.hint")}>
            <button
              type="button"
              onClick={() => signOutAndReturn(() => logout(false))}
              className="inline-flex items-center gap-2 rounded-full border border-destructive/30 bg-destructive/10 px-4 py-2 text-[12.5px] font-medium text-destructive transition-colors hover:bg-destructive/15"
            >
              <LogOut className="h-3.5 w-3.5" />
              {t("user.signOut")}
            </button>
          </Panel>
        )}
      </div>
    </div>
  );
}