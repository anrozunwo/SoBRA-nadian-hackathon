import React from "react";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import BrandBlock from "@/components/shell/BrandBlock";
import RailNav from "@/components/shell/RailNav";
import RailControls from "@/components/shell/RailControls";
import UserMenu from "@/components/shell/UserMenu";
import { useI18n } from "@/lib/i18n";

export default function SideRail({ collapsed, onToggle }) {
  const { t } = useI18n();

  return (
    <aside
      className={`sticky top-0 hidden h-screen shrink-0 flex-col border-r border-border bg-card/50 transition-[width] duration-300 md:flex ${
        collapsed ? "w-[76px]" : "w-[248px]"
      }`}
    >
      <div
        className={`flex h-16 shrink-0 items-center border-b border-border px-3 ${
          collapsed ? "justify-center" : "justify-between gap-2"
        }`}
      >
        <BrandBlock compact={collapsed} />
        {!collapsed && (
          <button
            type="button"
            onClick={onToggle}
            aria-label={t("nav.collapse")}
            title={t("nav.collapse")}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-surface hover:text-foreground"
          >
            <PanelLeftClose className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-4">
        <RailNav collapsed={collapsed} />
      </div>

      <div className="shrink-0 border-t border-border p-3">
        {collapsed && (
          <button
            type="button"
            onClick={onToggle}
            aria-label={t("nav.expand")}
            title={t("nav.expand")}
            className="mx-auto mb-2 flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-surface hover:text-foreground"
          >
            <PanelLeftOpen className="h-4 w-4" />
          </button>
        )}
        <div className={`mb-2 flex ${collapsed ? "justify-center" : "justify-start"}`}>
          <RailControls collapsed={collapsed} />
        </div>
        <UserMenu collapsed={collapsed} />
      </div>
    </aside>
  );
}