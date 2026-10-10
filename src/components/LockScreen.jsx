import React, { useState } from "react";
import { ArrowRight, KeyRound, Loader2 } from "lucide-react";
import BrandMark from "@/components/BrandMark";
import { useLock } from "@/lib/lock";
import { useI18n } from "@/lib/i18n";

/** Full-screen passcode prompt shown to locked visitors who have already seen onboarding. */
export default function LockScreen() {
  const { t } = useI18n();
  const { unlock, verifying } = useLock();
  const [passcode, setPasscode] = useState("");
  const [error, setError] = useState("");

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    const ok = await unlock(passcode.trim());
    if (!ok) setError(t("lock.wrong"));
  };

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center overflow-y-auto bg-background p-4 text-foreground"
      style={{ backgroundImage: "radial-gradient(120% 80% at 50% -10%, hsl(184 58% 16% / 0.85), hsl(var(--background)) 60%)" }}
    >
      <form onSubmit={submit} className="w-full max-w-sm rounded-3xl border border-border bg-card p-8 text-center">
        <div className="flex justify-center">
          <BrandMark size={40} />
        </div>
        <div className="mx-auto mt-5 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
          <KeyRound className="h-6 w-6" />
        </div>
        <h1 className="mt-4 font-display text-2xl tracking-tight">{t("lock.title")}</h1>
        <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">{t("lock.body")}</p>
        <input
          type="password"
          value={passcode}
          onChange={(event) => setPasscode(event.target.value)}
          placeholder={t("lock.placeholder")}
          autoFocus
          autoComplete="off"
          className="mt-5 w-full rounded-xl border border-input bg-background px-4 py-3 text-center text-[15px] tracking-widest outline-none transition-colors placeholder:tracking-normal focus:border-primary/50 focus:ring-2 focus:ring-ring/20"
        />
        {error && <p className="mt-2 text-[12px] text-destructive">{error}</p>}
        <button
          type="submit"
          disabled={verifying || !passcode.trim()}
          className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 text-[14px] font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
        >
          {verifying ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />}
          {t("lock.enter")}
        </button>
      </form>
    </div>
  );
}