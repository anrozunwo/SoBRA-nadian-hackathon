import React, { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import SideRail from "@/components/shell/SideRail";
import MobileTopBar from "@/components/shell/MobileTopBar";
import AppFooter from "@/components/shell/AppFooter";
import OnboardingFlow from "@/components/onboarding/OnboardingFlow";
import LockScreen from "@/components/LockScreen";
import { useLock } from "@/lib/lock";
import { useAuth } from "@/lib/AuthContext";
import { isOnboardingPending } from "@/lib/onboarding";

const STORAGE_KEY = "sobra.rail";

/** Application chrome: collapsible left rail on desktop, sheet nav on mobile.
 *  The whole site is master-lock gated; onboarding is the only thing visible
 *  to a locked first-time visitor, and the passcode is collected at its end. */
export default function AppShell() {
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEY) === "collapsed";
    } catch (error) {
      return false;
    }
  });
  const { unlocked } = useLock();
  const { user } = useAuth();
  const onboardingPending = isOnboardingPending(user);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, collapsed ? "collapsed" : "expanded");
    } catch (error) {
      // storage is a convenience here, never a requirement
    }
  }, [collapsed]);

  if (!unlocked) {
    return onboardingPending ? <OnboardingFlow /> : <LockScreen />;
  }

  return (
    <div className="flex min-h-screen bg-background">
      <SideRail collapsed={collapsed} onToggle={() => setCollapsed((current) => !current)} />
      <div className="flex min-w-0 flex-1 flex-col">
        <MobileTopBar />
        <main className="min-w-0 flex-1">
          <Outlet />
        </main>
        <AppFooter />
      </div>
      <OnboardingFlow />
    </div>
  );
}