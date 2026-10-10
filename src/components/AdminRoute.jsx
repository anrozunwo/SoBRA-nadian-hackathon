import { useEffect } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { ShieldAlert } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { useI18n } from "@/lib/i18n";

const DefaultFallback = () => (
  <div className="fixed inset-0 flex items-center justify-center">
    <div className="h-8 w-8 animate-spin rounded-full border-4 border-border border-t-primary" />
  </div>
);

/** Administrators only: anyone else is sent to sign in or told it is not their page. */
export default function AdminRoute() {
  const { user, isAuthenticated, isLoadingAuth, authChecked, checkUserAuth } = useAuth();
  const { t } = useI18n();

  useEffect(() => {
    if (!authChecked && !isLoadingAuth) checkUserAuth();
  }, [authChecked, isLoadingAuth, checkUserAuth]);

  if (isLoadingAuth || !authChecked) return <DefaultFallback />;

  if (!isAuthenticated) return <Navigate to="/login" replace />;

  if (!user || user.role !== "admin") {
    return (
      <div className="mx-auto max-w-xl px-5 py-16 text-center">
        <ShieldAlert className="mx-auto h-6 w-6 text-muted-foreground" />
        <h1 className="mt-4 font-display text-xl tracking-tight">{t("admin.denied.title")}</h1>
        <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">{t("admin.denied.body")}</p>
      </div>
    );
  }

  return <Outlet />;
}