import React from "react";
import { Link, useLocation } from "react-router-dom";
import { BookOpen, Coffee, LayoutDashboard, Library, SquarePen } from "lucide-react";
import { useI18n } from "@/lib/i18n";

const CTA = {
  to: "/configure",
  key: "nav.newResearch",
  icon: SquarePen,
  match: (path) => path === "/configure" || path === "/review",
};

const ITEMS = [
  { to: "/", key: "nav.overview", icon: LayoutDashboard, match: (path) => path === "/" },
  {
    to: "/projects",
    key: "nav.researchLog",
    icon: Library,
    match: (path) =>
      path === "/projects" || path.startsWith("/results/") || path.startsWith("/research/") || path.startsWith("/r/"),
  },
  { to: "/guide", key: "nav.guide", icon: BookOpen, match: (path) => path === "/guide" },
  { to: "/guide/simple", key: "nav.explainGrandma", icon: Coffee, match: (path) => path === "/guide/simple" },
];

function linkClass(active, collapsed) {
  return `flex items-center gap-3 rounded-xl py-2.5 text-[13px] transition-colors ${
    collapsed ? "justify-center px-0" : "px-3"
  } ${active ? "bg-primary/10 font-medium text-primary" : "text-muted-foreground hover:bg-surface hover:text-foreground"}`;
}

export default function RailNav({ collapsed = false, onNavigate }) {
  const { pathname } = useLocation();
  const { t } = useI18n();
  const CtaIcon = CTA.icon;
  const ctaActive = CTA.match(pathname);

  return (
    <div className="flex flex-col gap-4">
      <Link
        to={CTA.to}
        onClick={onNavigate}
        title={t(CTA.key)}
        className={`inline-flex items-center gap-2 rounded-xl bg-primary text-[13px] font-medium text-primary-foreground transition-opacity hover:opacity-90 ${
          collapsed ? "mx-auto h-10 w-10 justify-center" : "justify-center px-3 py-2.5"
        } ${ctaActive ? "ring-2 ring-primary/25 ring-offset-2 ring-offset-background" : ""}`}
      >
        <CtaIcon className="h-4 w-4" />
        {!collapsed && <span className="truncate">{t(CTA.key)}</span>}
      </Link>

      <nav className="flex flex-col gap-1">
        {ITEMS.map((item) => {
          const active = item.match(pathname);
          const Icon = item.icon;
          return (
            <Link
              key={item.to}
              to={item.to}
              onClick={onNavigate}
              title={t(item.key)}
              aria-current={active ? "page" : undefined}
              className={linkClass(active, collapsed)}
            >
              <Icon className="h-[18px] w-[18px]" />
              {!collapsed && <span className="truncate">{t(item.key)}</span>}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}