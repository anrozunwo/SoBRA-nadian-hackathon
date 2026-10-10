const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useCallback, useEffect, useState } from "react";
import { Database, FileText, FlaskConical, Library, Lightbulb, Users } from "lucide-react";

import StatCard from "@/components/admin/StatCard";
import RunsChart from "@/components/admin/RunsChart";
import UserRoster from "@/components/admin/UserRoster";
import CreditRequests from "@/components/admin/CreditRequests";
import { useI18n } from "@/lib/i18n";

export default function Admin() {
  const { t } = useI18n();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const response = await db.functions.invoke("adminConsole", { action: "stats" });
      setData(response.data);
      setError("");
    } catch (err) {
      setError(t("admin.loadError"));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (error) {
    return (
      <div className="mx-auto max-w-5xl px-5 py-10">
        <p className="text-[13.5px] text-destructive">{error}</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <div className="h-7 w-7 animate-spin rounded-full border-2 border-border border-t-primary" />
      </div>
    );
  }

  const users = data.users || {};
  const projects = data.projects || {};
  const papers = data.papers || {};
  const records = data.records || {};
  const insights = data.insights || {};

  return (
    <div className="bg-background">
      <main className="mx-auto max-w-5xl px-5 py-8 sm:py-10">
        <p className="text-[11px] uppercase tracking-[0.16em] text-muted-foreground">{t("admin.eyebrow")}</p>
        <h1 className="mt-2.5 font-display text-2xl tracking-tight sm:text-3xl">{t("admin.title")}</h1>
        <p className="mt-2.5 max-w-2xl text-[13px] leading-relaxed text-muted-foreground">{t("admin.body")}</p>

        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <StatCard
            icon={Users}
            label={t("admin.stat.users")}
            value={users.total || 0}
            hint={t("admin.stat.usersHint", { admins: users.admins || 0, members: users.members || 0 })}
          />
          <StatCard
            icon={FileText}
            label={t("admin.stat.projects")}
            value={projects.total || 0}
            hint={t("admin.stat.projectsHint", { running: projects.running || 0, complete: projects.complete || 0 })}
          />
          <StatCard
            icon={Library}
            label={t("admin.stat.papers")}
            value={papers.total || 0}
            hint={t("admin.stat.papersHint", { seeds: papers.seeds || 0 })}
          />
          <StatCard
            icon={FlaskConical}
            label={t("admin.stat.records")}
            value={records.total || 0}
            hint={t("admin.stat.recordsHint", { reported: records.reported || 0 })}
          />
          <StatCard
            icon={Lightbulb}
            label={t("admin.stat.insights")}
            value={insights.total || 0}
            hint={t("admin.stat.insightsHint", { evidence: insights.evidence || 0 })}
          />
          <StatCard
            icon={Database}
            label={t("admin.stat.cache")}
            value={records.cached || 0}
            hint={t("admin.stat.cacheHint")}
          />
        </div>

        <section className="mt-4 rounded-2xl border border-border bg-card p-5">
          <h2 className="text-[14px] font-medium text-foreground">{t("admin.activity.title")}</h2>
          <p className="mt-1 text-[12.5px] leading-relaxed text-muted-foreground">{t("admin.activity.hint")}</p>
          <div className="mt-4">
            <RunsChart days={data.activity || []} />
          </div>
        </section>

        <section className="mt-4 rounded-2xl border border-border bg-card p-5">
          <h2 className="text-[14px] font-medium text-foreground">{t("admin.roster.title")}</h2>
          <p className="mt-1 text-[12.5px] leading-relaxed text-muted-foreground">{t("admin.roster.hint")}</p>
          <div className="mt-4">
            <UserRoster users={data.roster || []} onChanged={load} />
          </div>
        </section>

        <section className="mt-4 rounded-2xl border border-border bg-card p-5">
          <h2 className="text-[14px] font-medium text-foreground">{t("admin.credits.title")}</h2>
          <p className="mt-1 text-[12.5px] leading-relaxed text-muted-foreground">{t("admin.credits.hint")}</p>
          <div className="mt-4">
            <CreditRequests requests={data.creditRequests || []} onChanged={load} />
          </div>
        </section>
      </main>
    </div>
  );
}