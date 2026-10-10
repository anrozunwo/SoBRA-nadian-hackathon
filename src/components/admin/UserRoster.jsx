const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useState } from "react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useAuth } from "@/lib/AuthContext";
import { useI18n } from "@/lib/i18n";

const ROLES = ["user", "admin"];

function initials(user) {
  const source = user.full_name || user.email || "";
  const parts = source.trim().split(/[\s@._-]+/).filter(Boolean);
  return parts.length ? parts.slice(0, 2).map((part) => part[0].toUpperCase()).join("") : "钠";
}

/** The people in this workspace, with the role each of them holds. */
export default function UserRoster({ users = [], onChanged }) {
  const { t } = useI18n();
  const { user: current } = useAuth();
  const [busy, setBusy] = useState("");
  const [notice, setNotice] = useState("");

  const changeRole = async (target, role) => {
    if (role === target.role) return;
    setBusy(target.id);
    setNotice("");
    try {
      const response = await db.functions.invoke("adminConsole", {
        action: "setRole",
        user_id: target.id,
        role,
      });
      if (response.data && response.data.updated) {
        setNotice(t("admin.roster.saved"));
        if (onChanged) onChanged();
      } else {
        setNotice(t("admin.roster.failed"));
      }
    } catch (error) {
      setNotice(t("admin.roster.failed"));
    } finally {
      setBusy("");
    }
  };

  return (
    <div>
      {notice && <p className="mb-3 text-[12.5px] text-muted-foreground">{notice}</p>}
      <ul className="divide-y divide-border rounded-2xl border border-border">
        {users.map((person) => {
          const isSelf = current && person.id === current.id;
          return (
            <li key={person.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
              <div className="flex min-w-0 items-center gap-3">
                <Avatar className="h-8 w-8 shrink-0 border border-border">
                  <AvatarFallback className="bg-accent text-[11px] font-semibold text-accent-foreground">
                    {initials(person)}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <p className="truncate text-[13px] text-foreground">
                    {person.full_name || person.email}
                    {isSelf && <span className="ml-2 text-[11px] text-muted-foreground">{t("admin.roster.you")}</span>}
                  </p>
                  <p className="truncate text-[11.5px] text-muted-foreground">{person.email}</p>
                </div>
              </div>

              <label className="flex items-center gap-2 text-[11.5px] text-muted-foreground">
                {t("admin.roster.role")}
                <select
                  value={person.role === "admin" ? "admin" : "user"}
                  disabled={isSelf || busy === person.id}
                  onChange={(event) => changeRole(person, event.target.value)}
                  className="rounded-lg border border-input bg-background px-2.5 py-1.5 text-[12.5px] text-foreground outline-none transition-colors focus:border-primary/50 disabled:opacity-60"
                >
                  {ROLES.map((role) => (
                    <option key={role} value={role}>
                      {t(role === "admin" ? "settings.account.admin" : "settings.account.member")}
                    </option>
                  ))}
                </select>
              </label>
            </li>
          );
        })}
      </ul>
    </div>
  );
}