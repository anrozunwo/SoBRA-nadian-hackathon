import React from "react";
import { Link } from "react-router-dom";
import { Library, Play, RotateCcw } from "lucide-react";
import { openOnboarding } from "@/lib/onboarding";
import { useGuide } from "@/lib/guideContent";

export default function GuideCta() {
  const guide = useGuide();

  return (
    <div className="rounded-3xl border border-border bg-card p-6 sm:p-8">
      <h2 className="font-display text-xl tracking-tight sm:text-2xl">{guide.cta.title}</h2>
      <p className="mt-2.5 max-w-2xl text-[13px] leading-relaxed text-muted-foreground">{guide.cta.body}</p>
      <div className="mt-5 flex flex-wrap items-center gap-2.5">
        <Link
          to="/configure"
          className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-[13px] font-medium text-primary-foreground transition-opacity hover:opacity-90"
        >
          <Play className="h-3.5 w-3.5" />
          {guide.cta.start}
        </Link>
        <button
          type="button"
          onClick={openOnboarding}
          className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-5 py-2.5 text-[13px] font-medium transition-colors hover:border-primary/30"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          {guide.cta.replay}
        </button>
        <Link
          to="/projects"
          className="inline-flex items-center gap-2 rounded-full px-3 py-2.5 text-[12.5px] text-muted-foreground transition-colors hover:text-foreground"
        >
          <Library className="h-3.5 w-3.5" />
          {guide.cta.log}
        </Link>
      </div>
    </div>
  );
}