import React from "react";
import { Check, Loader2 } from "lucide-react";
import { useI18n } from "@/lib/i18n";

/** Stage-based progress timeline. No invented precision: a stage is done,
 *  running, or pending. Stage labels are translated by stage key. */
export default function StageTimeline({ stages = [], progress = 0, status = "running" }) {
  const { t } = useI18n();

  return (
    <div className="rounded-2xl border border-border bg-card p-5 sm:p-6">
      <div className="flex items-center justify-between gap-4">
        <p className="text-[11px] uppercase tracking-[0.16em] text-muted-foreground">{t("stage.pipeline")}</p>
        <p className="text-[12px] text-muted-foreground num">{t("stage.stageBased", { progress })}</p>
      </div>

      <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-surface">
        <div
          className="h-full rounded-full bg-primary transition-all duration-700 ease-out"
          style={{ width: `${Math.max(3, progress)}%` }}
        />
      </div>

      <ol className="mt-5 space-y-1">
        {stages.map((stage) => {
          const done = stage.status === "done";
          const running = stage.status === "running";
          const key = `stage.${stage.key}`;
          const label = t(key);
          return (
            <li
              key={stage.key}
              className={`flex items-center gap-3 rounded-xl px-3 py-2 transition-colors ${running ? "bg-surface" : ""}`}
            >
              <span className="flex h-5 w-5 shrink-0 items-center justify-center">
                {done ? (
                  <Check className="h-4 w-4 text-fact" strokeWidth={2.5} />
                ) : running ? (
                  <Loader2 className="h-4 w-4 animate-spin text-primary" />
                ) : (
                  <span className="h-2.5 w-2.5 rounded-full border border-border" />
                )}
              </span>
              <span
                className={`text-[13px] ${
                  done ? "text-muted-foreground" : running ? "font-medium text-foreground" : "text-muted-foreground/60"
                }`}
              >
                {label === key ? stage.label : label}
              </span>
            </li>
          );
        })}
      </ol>

      {status === "complete" && (
        <p className="mt-4 rounded-xl bg-fact-soft px-3.5 py-3 text-[12.5px] text-fact">{t("stage.complete")}</p>
      )}
    </div>
  );
}