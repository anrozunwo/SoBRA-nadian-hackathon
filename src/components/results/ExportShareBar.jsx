import React, { useState } from "react";
import { Check, FileCode, FileText, FileType, Globe, Link2, Share2 } from "lucide-react";
import {
  exportReportHtml, exportReportMarkdown, exportReportDoc,
  shareTwitter, shareReddit, copyPublicLink, publicReportUrl,
} from "@/lib/reportExport";
import { useI18n } from "@/lib/i18n";

/** Export the finished report (PDF / Markdown / Word) and share it publicly. */
export default function ExportShareBar({ project, data }) {
  const { t, c } = useI18n();
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState("");
  const url = publicReportUrl(project.short_id);
  const ctx = { t, c };
  const shareText = `${t("results.reportTitle")}: ${project.title || ""}`;

  const run = (key, fn) => async () => {
    setBusy(key);
    try {
      await fn();
    } finally {
      setBusy("");
    }
  };

  const handleCopy = async () => {
    await copyPublicLink(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  const btn =
    "inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-[12px] font-medium text-foreground/85 transition-colors hover:border-primary/30 hover:bg-surface disabled:opacity-60";

  return (
    <section className="rounded-3xl border border-border bg-card p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-[14px] font-semibold tracking-tight">{t("results.export")}</h2>
          <p className="mt-1 max-w-xl text-[12px] leading-relaxed text-muted-foreground">{t("results.exportHint")}</p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-fact-soft px-3 py-1 text-[10.5px] font-semibold uppercase tracking-wider text-fact">
          <Globe className="h-3 w-3" />
          {t("results.publicBadge")}
        </span>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" onClick={run("html", () => exportReportHtml(data, ctx))} disabled={busy === "html"} className={btn}>
          <FileCode className="h-3.5 w-3.5" /> {t("results.exportHtml")}
        </button>
        <button type="button" onClick={run("md", () => exportReportMarkdown(data, ctx))} disabled={busy === "md"} className={btn}>
          <FileText className="h-3.5 w-3.5" /> {t("results.exportMd")}
        </button>
        <button type="button" onClick={run("doc", () => exportReportDoc(data, ctx))} disabled={busy === "doc"} className={btn}>
          <FileType className="h-3.5 w-3.5" /> {t("results.exportDoc")}
        </button>

        <span className="mx-1 hidden w-px self-stretch bg-border sm:inline-block" />

        <button type="button" onClick={() => shareTwitter(url, shareText)} className={btn}>
          <Share2 className="h-3.5 w-3.5" /> {t("results.shareTwitter")}
        </button>
        <button type="button" onClick={() => shareReddit(url, project.title || shareText)} className={btn}>
          <Globe className="h-3.5 w-3.5" /> {t("results.shareReddit")}
        </button>
        <button type="button" onClick={handleCopy} className={btn}>
          {copied ? <Check className="h-3.5 w-3.5 text-fact" /> : <Link2 className="h-3.5 w-3.5" />}
          {copied ? t("results.copied") : t("results.copyLink")}
        </button>

        <button type="button" disabled title={t("results.exportGDriveSoon")} className={`${btn} cursor-not-allowed opacity-60`}>
          <Globe className="h-3.5 w-3.5" /> {t("results.exportGDrive")}
          <span className="ml-1 rounded-full bg-surface px-1.5 py-0.5 text-[9.5px] uppercase tracking-wider text-muted-foreground">
            {t("results.exportGDriveSoon")}
          </span>
        </button>
      </div>
    </section>
  );
}