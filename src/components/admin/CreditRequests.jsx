import React, { useState } from "react";
import { Check, Loader2, X } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useI18n } from "@/lib/i18n";

/** Admin review of member credit requests. Approve grants bonus runs to the user. */
export default function CreditRequests({ requests = [], onChanged }) {
    const { t } = useI18n();
    const [busy, setBusy] = useState("");
    const [grant, setGrant] = useState({});
    const [flash, setFlash] = useState("");

    const pending = requests.filter((r) => r.status === "pending");

    const act = async (id, action) => {
        setBusy(`${action}:${id}`);
        setFlash("");
        try {
            await base44.functions.invoke("adminConsole", {
                action,
                request_id: id,
                granted_amount: Number(grant[id]) || undefined,
            });
            setFlash(action === "approveCredit" ? t("admin.credits.approved") : t("admin.credits.rejected"));
            await onChanged();
        } catch (error) {
            setFlash(t("admin.credits.failed"));
        } finally {
            setBusy("");
        }
    };

    if (!pending.length) {
        return <p className="mt-3 text-[12.5px] text-muted-foreground">{t("admin.credits.empty")}</p>;
    }

    return (
        <div>
            {flash && <p className="mb-3 text-[12px] text-foreground">{flash}</p>}
            <ul className="divide-y divide-border">
                {pending.map((r) => (
                    <li key={r.id} className="flex flex-wrap items-end justify-between gap-4 py-3">
                        <div className="min-w-0">
                            <p className="text-[12.5px] text-foreground">
                                <span className="font-medium">{r.user_name || r.user_email || t("admin.credits.user")}</span>
                                {r.user_email ? <span className="text-muted-foreground"> · {r.user_email}</span> : ""}
                            </p>
                            <p className="mt-1 text-[11.5px] text-muted-foreground">
                                {t("admin.credits.requested")}: <span className="num">{r.amount}</span>
                                {r.reason ? ` · ${r.reason}` : ""}
                            </p>
                            <p className="text-[10.5px] text-muted-foreground">{new Date(r.created_date).toLocaleString()}</p>
                        </div>
                        <div className="flex items-end gap-2">
                            <label className="text-[10.5px] uppercase tracking-wider text-muted-foreground">
                                {t("admin.credits.grant")}
                                <input
                                    type="number"
                                    min={1}
                                    max={50}
                                    defaultValue={r.amount || 1}
                                    onChange={(e) => setGrant((g) => ({ ...g, [r.id]: e.target.value }))}
                                    className="ml-2 w-16 rounded-lg border border-input bg-background px-2 py-1.5 text-[12px] outline-none focus:border-primary/50 num"
                                />
                            </label>
                            <button
                                type="button"
                                onClick={() => act(r.id, "approveCredit")}
                                disabled={!!busy}
                                className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-1.5 text-[12px] font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
                            >
                                {busy === `approveCredit:${r.id}` ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />}
                                {t("admin.credits.approve")}
                            </button>
                            <button
                                type="button"
                                onClick={() => act(r.id, "rejectCredit")}
                                disabled={!!busy}
                                className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-[12px] font-medium text-muted-foreground transition-colors hover:border-destructive/30 hover:text-destructive disabled:opacity-60"
                            >
                                {busy === `rejectCredit:${r.id}` ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <X className="h-3.5 w-3.5" />}
                                {t("admin.credits.reject")}
                            </button>
                        </div>
                    </li>
                ))}
            </ul>
        </div>
    );
}