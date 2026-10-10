import React from "react";
import { Link, useLocation } from "react-router-dom";
import { Coffee, Coins, LayoutDashboard, Library, Lock, Settings, ShieldCheck, SquarePen } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { useI18n } from "@/lib/i18n";

const CTA = {
  to: "/configure",
  key: "nav.newResearch",
  icon: SquarePen,
  gated: true,
  match: (path) => path === "/configure" || path === "/review",
};

const ITEMS = [
  { to: "/", key: "nav.overview", icon: LayoutDashboard, match: (path) => path === "/" },
  {
    to: "/projects",
    key: "nav.researchLog",
    icon: Library,
    match: (path) => path === "/projects" || path.startsWith("/results/") || path.startsWith("/research/"),
  },
  { to: "/guide/simple", key: "nav.explainGrandma", icon: Coffee, match: (path) => path === "/guide" || path === "/guide/simple" },
];

const SETTINGS_ITEM = { to: "/settings", key: "nav.settings", icon: Settings, gated: true, match: (path) => path === "/settings" };
const USAGE_ITEM = { to: "/usage", key: "nav.usage", icon: Coins, gated: true, match: (path) => path === "/usage" };
const ADMIN_ITEM = { to: "/admin", key: "nav.admin", icon: ShieldCheck, match: (path) => path === "/admin" };

/** Nav icon carrying a small lock when the action needs a signed-in account. */
function IconWithLock({ Icon, locked, className }) {
  return (
    <span className="relative inline-flex shrink-0">
      <Icon className={className} />
      {locked && (
        <span className="absolute -bottom-1.5 -right-1.5 inline-flex h-3.5 w-3.5 items-center justify-center rounded-full bg-card ring-1 ring-border">
          <Lock className="h-2.5 w-2.5 text-muted-foreground" />
        </span>
      )}
    </span>
  );
}

function linkClass(active, collapsed) {
  return `flex items-center gap-3 rounded-xl py-2.5 text-[13px] transition-colors ${
    collapsed ? "justify-center px-0" : "px-3"
  } ${active ? "bg-primary/10 font-medium text-primary" : "text-muted-foreground hover:bg-surface hover:text-foreground"}`;
}

export default function RailNav({ collapsed = false, onNavigate }) {
  const { pathname } = useLocation();
  const { t } = useI18n();
  const { user, isAuthenticated } = useAuth();
  const CtaIcon = CTA.icon;
  const ctaActive = CTA.match(pathname);

  // Signed-out visitors can read the research log and the guide without signing in,
  // so those links stay unlocked. Starting a run and opening settings need an account:
  // those links carry a lock, and sign-in returns the visitor to the page they wanted.
  const locked = !isAuthenticated;
  const target = (to, gated) => (gated && locked ? `/login?returnTo=${encodeURIComponent(to)}` : to);
  const title = (key, gated) => (gated && locked ? t("nav.locked") : t(key));

  const items = [...ITEMS, SETTINGS_ITEM, USAGE_ITEM];
  if (isAuthenticated && user && user.role === "admin") items.push(ADMIN_ITEM);

  return (
    <div className="flex flex-col gap-4">
      <Link
        to={target(CTA.to, CTA.gated)}
        onClick={onNavigate}
        title={title(CTA.key, CTA.gated)}
        className={`inline-flex items-center gap-2 rounded-xl bg-primary text-[13px] font-medium text-primary-foreground transition-opacity hover:opacity-90 ${
          collapsed ? "mx-auto h-10 w-10 justify-center" : "justify-center px-3 py-2.5"
        } ${ctaActive ? "ring-2 ring-primary/25 ring-offset-2 ring-offset-background" : ""}`}
      >
        <IconWithLock Icon={CtaIcon} locked={locked && CTA.gated} className="h-4 w-4" />
        {!collapsed && <span className="truncate">{t(CTA.key)}</span>}
      </Link>

      <nav className="flex flex-col gap-1">
        {items.map((item) => {
          const active = item.match(pathname);
          const Icon = item.icon;
          return (
            <Link
              key={item.to}
              to={target(item.to, item.gated)}
              onClick={onNavigate}
              title={title(item.key, item.gated)}
              aria-current={active ? "page" : undefined}
              className={linkClass(active, collapsed)}
            >
              <IconWithLock Icon={Icon} locked={locked && item.gated} className="h-[18px] w-[18px]" />
              {!collapsed && <span className="truncate">{t(item.key)}</span>}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}