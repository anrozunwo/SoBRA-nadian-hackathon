const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useEffect, useState } from "react";
import { Coins, Loader2, Sparkles } from "lucide-react";

import { useI18n } from "@/lib/i18n";

function startOfTodayUTC() {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())).toISOString();
}
function nextResetUTC() {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1)).toISOString();
}

function Stat({ label, value, hint }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-4">
      <p className="text-[10.5px] uppercase tracking-wider text-muted-foreground">{label}</p>
      <p className="mt-1 text-[22px] font-semibold tracking-tight text-foreground num">{value}</p>
      {hint && <p className="mt-1 text-[11.5px] leading-relaxed text-muted-foreground">{hint}</p>}
    </div>
  );
}

export default function Usage() {
  const { t } = useI18n();
  const [me, setMe] = useState(null);
  const [runsToday, setRunsToday] = useState(0);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [amount, setAmount] = useState(3);
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState("");

  const load = async (user) => {
    try {
      const since = startOfTodayUTC();
      const [countRes, reqs] = await Promise.all([
        db.entities.ResearchProject.count({ owner_id: user.id, created_date: { $gte: since } }),
        db.entities.CreditRequest.filter({ created_by_id: user.id }, { sort: "-created_date", limit: 20 }),
      ]);
      setRunsToday(countRes || 0);
      setRequests((reqs.items || reqs) || []);
    } catch (error) {
      // best-effort
    }
  };

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const user = await db.auth.me();
        if (cancelled) return;
        setMe(user);
        await load(user);
      } catch (error) {
        // not signed in — route guard should prevent this
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    setNotice("");
    setSubmitting(true);
    try {
      await db.entities.CreditRequest.create({
        user_id: me.id,
        user_name: me.full_name || "",
        user_email: me.email || "",
        amount: Math.max(1, Math.min(50, Number(amount) || 1)),
        reason: reason.trim(),
        status: "pending",
      });
      setNotice(t("usage.apply.success"));
      setReason("");
      setAmount(3);
      await load(me);
    } catch (error) {
      setNotice(t("usage.apply.failed"));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-[40vh] items-center justify-center">
        <div className="h-7 w-7 animate-spin rounded-full border-2 border-border border-t-primary" />
      </div>
    );
  }

  const isAdmin = me && me.role === "admin";
  const bonus = Number(me && me.bonus_credits) || 0;
  const usedToday = isAdmin ? 0 : runsToday;
  const limit = isAdmin ? null : 1;
  const remaining = isAdmin ? null : Math.max(0, (limit || 0) + bonus - usedToday);

  return (
    <div className="bg-background">
      <main className="mx-auto max-w-4xl px-5 py-8 sm:py-12">
        <p className="text-[11px] uppercase tracking-[0.16em] text-muted-foreground">{t("usage.eyebrow")}</p>
        <h1 className="mt-2.5 font-display text-2xl tracking-tight sm:text-3xl">{t("usage.title")}</h1>
        <p className="mt-2.5 max-w-2xl text-[13px] leading-relaxed text-muted-foreground">{t("usage.body")}</p>

        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          <Stat
            label={t("usage.daily")}
            value={isAdmin ? t("usage.unlimited") : t("usage.of", { used: usedToday, limit: limit || 0 })}
            hint={!isAdmin ? t("usage.nextReset", { time: new Date(nextResetUTC()).toLocaleString() }) : ""}
          />
          <Stat
            label={t("usage.bonus")}
            value={isAdmin ? t("usage.unlimited") : bonus}
            hint={!isAdmin ? t("usage.bonusHint") : ""}
          />
          <Stat
            label={t("usage.usedToday")}
            value={usedToday}
            hint={!isAdmin && remaining !== null ? `${Math.max(0, remaining)} left` : ""}
          />
        </div>

        {!isAdmin && (
          <section className="mt-6 rounded-2xl border border-border bg-card p-5">
            <h2 className="flex items-center gap-2 text-[14px] font-medium text-foreground">
              <Sparkles className="h-4 w-4 text-primary" />
              {t("usage.apply.title")}
            </h2>
            <p className="mt-1 text-[12.5px] leading-relaxed text-muted-foreground">{t("usage.apply.hint")}</p>
            <form onSubmit={submit} className="mt-4 grid gap-3 sm:grid-cols-[120px_1fr_auto] sm:items-end">
              <label className="block text-[12px] text-muted-foreground">
                {t("usage.apply.amount")}
                <input
                  type="number"
                  min={1}
                  max={50}
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-input bg-background px-3 py-2.5 text-[13px] outline-none focus:border-primary/50 focus:ring-2 focus:ring-ring/20 num"
                  required
                />
              </label>
              <label className="block text-[12px] text-muted-foreground">
                {t("usage.apply.reason")}
                <input
                  type="text"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder={t("usage.apply.reasonPlaceholder")}
                  className="mt-1 w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-[13px] outline-none focus:border-primary/50 focus:ring-2 focus:ring-ring/20"
                />
              </label>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex h-[42px] items-center justify-center gap-2 rounded-full bg-primary px-5 text-[13px] font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
              >
                {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Coins className="h-4 w-4" />}
                {submitting ? t("usage.apply.submitting") : t("usage.apply.submit")}
              </button>
            </form>
            {notice && <p className="mt-3 text-[12.5px] leading-relaxed text-foreground">{notice}</p>}
          </section>
        )}

        <section className="mt-6 rounded-2xl border border-border bg-card p-5">
          <h2 className="text-[14px] font-medium text-foreground">{t("usage.history.title")}</h2>
          {requests.length === 0 ? (
            <p className="mt-3 text-[12.5px] text-muted-foreground">{t("usage.history.empty")}</p>
          ) : (
            <ul className="mt-3 divide-y divide-border">
              {requests.map((r) => (
                <li key={r.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                  <div>
                    <p className="text-[12.5px] text-foreground">
                      {t("usage.apply.amount")}: <span className="num">{r.amount}</span>
                      {r.reason ? ` · ${r.reason}` : ""}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {new Date(r.created_date).toLocaleString()}
                    </p>
                  </div>
                  <span
                    className={`rounded-full border px-3 py-1 text-[10.5px] font-semibold uppercase tracking-wider ${
                      r.status === "pending"
                        ? "border-border bg-surface text-muted-foreground"
                        : r.status === "approved"
                          ? "border-fact/25 bg-fact-soft text-fact"
                          : "border-destructive/25 bg-destructive/10 text-destructive"
                    }`}
                  >
                    {r.status === "approved"
                      ? t("usage.status.approved", { count: r.granted_amount || 0 })
                      : t(`usage.status.${r.status}`)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  );
}