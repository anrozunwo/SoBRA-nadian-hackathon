import React, { useState } from "react";
import { Check } from "lucide-react";
import { DEPTH_IDS, depthMeta } from "@/lib/researchConfig";
import { useGuide } from "@/lib/guideContent";
import { useI18n } from "@/lib/i18n";

/** Compare the three depths; the selected card reveals what the run covers. */
export default function DepthExplorer() {
  const { t } = useI18n();
  const guide = useGuide();
  const [activeId, setActiveId] = useState("standard");

  return (
    <div className="grid gap-3 sm:grid-cols-3">
      {DEPTH_IDS.map((id) => {
        const meta = depthMeta(id, t);
        const active = id === activeId;
        return (
          <button
            key={id}
            type="button"
            onClick={() => setActiveId(id)}
            aria-pressed={active}
            className={`flex h-full flex-col rounded-2xl border p-4 text-left transition-all duration-300 ${
              active ? "border-primary/50 bg-surface shadow-sm" : "border-border bg-card hover:border-primary/25"
            }`}
          >
            <span className="flex items-center justify-between gap-2">
              <span className="text-[14px] font-semibold tracking-tight">{meta.title}</span>
              {active && <Check className="h-4 w-4 text-primary" strokeWidth={2.5} />}
            </span>
            <span className="mt-1 text-[11px] uppercase tracking-wider text-muted-foreground">{meta.tagline}</span>
            <span className="num mt-3 text-[13px] font-medium text-foreground/85">{meta.papers}</span>
            <span className="mt-0.5 text-[11.5px] text-muted-foreground">{meta.deep}</span>
            <span className="mt-3 block text-[10.5px] uppercase tracking-[0.14em] text-muted-foreground">
              {guide.setup.depthBest}
            </span>
            <span className="mt-1.5 block text-[12px] leading-relaxed text-muted-foreground">{guide.setup.depth[id]}</span>
            {active && (
              <span className="mt-3 space-y-1.5 border-t border-border pt-3">
                {meta.bullets.map((bullet) => (
                  <span key={bullet} className="flex items-start gap-2 text-[12px] leading-relaxed text-muted-foreground">
                    <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-primary/70" />
                    {bullet}
                  </span>
                ))}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}