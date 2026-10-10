import React from "react";
import { format } from "date-fns";
import { useI18n } from "@/lib/i18n";

/** Author of a research log entry: initial, name and the date it was started. */
export default function LogOwner({ name, date }) {
  const { t } = useI18n();
  const label = (name || "").trim() || t("projects.unknownOwner");
  const initial = label.charAt(0).toUpperCase();

  let when = "";
  if (date) {
    try {
      when = format(new Date(date), "yyyy-MM-dd");
    } catch (error) {
      when = "";
    }
  }

  return (
    <span className="inline-flex min-w-0 items-center gap-2">
      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[10.5px] font-semibold text-primary">
        {initial}
      </span>
      <span className="truncate text-[12px] text-foreground/80">{label}</span>
      {when && <span className="shrink-0 text-[11.5px] text-muted-foreground num">· {when}</span>}
    </span>
  );
}