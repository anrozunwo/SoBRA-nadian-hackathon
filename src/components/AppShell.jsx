import React, { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import SideRail from "@/components/shell/SideRail";
import MobileTopBar from "@/components/shell/MobileTopBar";
import OnboardingFlow from "@/components/onboarding/OnboardingFlow";
import WelcomeOverlay from "@/components/welcome/WelcomeOverlay";

const STORAGE_KEY = "sobra.rail";

/** Application chrome: collapsible left rail on desktop, sheet nav on mobile. */
export default function AppShell() {
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEY) === "collapsed";
    } catch (error) {
      return false;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, collapsed ? "collapsed" : "expanded");
    } catch (error) {
      // storage is a convenience here, never a requirement
    }
  }, [collapsed]);

  return (
    <div className="flex min-h-screen bg-background">
      <SideRail collapsed={collapsed} onToggle={() => setCollapsed((current) => !current)} />
      <div className="flex min-w-0 flex-1 flex-col">
        <MobileTopBar />
        <main className="min-w-0 flex-1">
          <Outlet />
        </main>
      </div>

      <WelcomeOverlay />
      <OnboardingFlow />
    </div>
  );
}