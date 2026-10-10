import React from "react";
import { Link } from "react-router-dom";
import { BookOpen, Coffee, LogIn, LogOut, Settings as SettingsIcon } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useAuth } from "@/lib/AuthContext";
import { useI18n } from "@/lib/i18n";

/** Sign out, then land on the login screen rather than back on the app. */
export function signOutAndReturn(clearSession) {
  clearSession();
  window.location.href = "/login";
}

function initials(user) {
  const source = (user && (user.full_name || user.email)) || "";
  const parts = source.trim().split(/[\s@._-]+/).filter(Boolean);
  if (!parts.length) return "钠";
  return parts.slice(0, 2).map((part) => part[0].toUpperCase()).join("");
}

export default function UserMenu({ collapsed = false, align = "end", onNavigate }) {
  const { t } = useI18n();
  const { user, logout } = useAuth();

  const name = user ? user.full_name || user.email : t("user.guest");
  const secondary = user ? user.email : t("user.signIn");

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          title={name}
          className={`flex w-full items-center gap-2.5 rounded-xl border border-transparent p-1.5 text-left transition-colors hover:border-border hover:bg-surface ${
            collapsed ? "justify-center" : ""
          }`}
        >
          <Avatar className="h-8 w-8 shrink-0 border border-border">
            <AvatarFallback className="bg-accent text-[11.5px] font-semibold text-accent-foreground">
              {initials(user)}
            </AvatarFallback>
          </Avatar>
          {!collapsed && (
            <span className="flex min-w-0 flex-1 flex-col leading-tight">
              <span className="truncate text-[12.5px] font-medium text-foreground">{name}</span>
              <span className="truncate text-[11px] text-muted-foreground">{secondary}</span>
            </span>
          )}
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align={align} side="top" className="w-60">
        <DropdownMenuLabel className="flex flex-col gap-0.5">
          <span className="truncate text-[12.5px] font-medium text-foreground">{name}</span>
          <span className="truncate text-[11px] font-normal text-muted-foreground">{secondary}</span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />

        {user && (
          <DropdownMenuItem asChild className="cursor-pointer">
            <Link to="/settings" onClick={onNavigate}>
              <SettingsIcon className="mr-2 h-4 w-4" />
              {t("user.settings")}
            </Link>
          </DropdownMenuItem>
        )}

        <DropdownMenuItem asChild className="cursor-pointer">
          <Link to="/guide" onClick={onNavigate}>
            <BookOpen className="mr-2 h-4 w-4" />
            {t("user.guide")}
          </Link>
        </DropdownMenuItem>

        <DropdownMenuItem asChild className="cursor-pointer">
          <Link to="/guide/simple" onClick={onNavigate}>
            <Coffee className="mr-2 h-4 w-4" />
            {t("nav.explainGrandma")}
          </Link>
        </DropdownMenuItem>

        <DropdownMenuSeparator />
        {user ? (
          <DropdownMenuItem
            onSelect={() => signOutAndReturn(() => logout(false))}
            className="cursor-pointer text-destructive focus:text-destructive"
          >
            <LogOut className="mr-2 h-4 w-4" />
            {t("user.signOut")}
          </DropdownMenuItem>
        ) : (
          <DropdownMenuItem asChild className="cursor-pointer">
            <Link to="/login" onClick={onNavigate}>
              <LogIn className="mr-2 h-4 w-4" />
              {t("user.signIn")}
            </Link>
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}