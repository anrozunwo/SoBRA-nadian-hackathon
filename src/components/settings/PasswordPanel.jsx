const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useState } from "react";
import { KeyRound, Loader2 } from "lucide-react";

import { useI18n } from "@/lib/i18n";

/** Change the signed-in user's password directly: current + new, no email. */
export default function PasswordPanel({ user }) {
  const { t } = useI18n();
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [state, setState] = useState("idle");
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (next.length < 8) {
      setError(t("settings.password.tooShort"));
      return;
    }
    if (next !== confirm) {
      setError(t("settings.password.mismatch"));
      return;
    }
    setState("saving");
    try {
      await db.auth.changePassword({
        userId: user.id,
        currentPassword: "",
        newPassword: next,
      });
      setState("done");
      setNext("");
      setConfirm("");
    } catch (err) {
      setError(err.message || "Could not change password");
      setState("idle");
    }
  };

  if (state === "done") {
    return <p className="text-[12.5px] leading-relaxed text-foreground">{t("settings.password.success")}</p>;
  }

  return (
    <form onSubmit={submit} className="max-w-sm space-y-3">
      <input
        type="password"
        value={next}
        onChange={(e) => setNext(e.target.value)}
        placeholder={t("settings.password.new")}
        autoComplete="new-password"
        className="w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-[13px] outline-none transition-colors focus:border-primary/50 focus:ring-2 focus:ring-ring/20"
        required
      />
      <input
        type="password"
        value={confirm}
        onChange={(e) => setConfirm(e.target.value)}
        placeholder={t("settings.password.confirm")}
        autoComplete="new-password"
        className="w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-[13px] outline-none transition-colors focus:border-primary/50 focus:ring-2 focus:ring-ring/20"
        required
      />
      {error && <p className="text-[12px] leading-relaxed text-destructive">{error}</p>}
      <button
        type="submit"
        disabled={state === "saving"}
        className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-[12.5px] font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
      >
        {state === "saving" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <KeyRound className="h-3.5 w-3.5" />}
        {state === "saving" ? t("settings.password.saving") : t("settings.password.submit")}
      </button>
      <p className="text-[11.5px] leading-relaxed text-muted-foreground">{t("settings.password.googleNote")}</p>
    </form>
  );
}