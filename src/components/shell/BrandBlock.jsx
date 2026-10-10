import React from "react";
import { Link } from "react-router-dom";
import BrandMark from "@/components/BrandMark";
import { useI18n } from "@/lib/i18n";

/** SoBRA wordmark + subtitle. Collapses to the [So] tile alone when the rail is narrow. */
export default function BrandBlock({ compact = false, size = 34, onNavigate }) {
  const { t } = useI18n();

  return (
    <Link
      to="/"
      onClick={onNavigate}
      className={`flex min-w-0 items-center gap-2.5 ${compact ? "justify-center" : ""}`}
    >
      <BrandMark size={size} wordmark={!compact} />
      {!compact && (
        <span className="flex min-w-0 flex-col leading-none">
          <span className="truncate text-[9.5px] uppercase tracking-[0.16em] text-muted-foreground">
            {t("nav.brandSubtitle")}
          </span>
        </span>
      )}
    </Link>
  );
}