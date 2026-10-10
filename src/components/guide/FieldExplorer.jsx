import React, { useState } from "react";
import { Lightbulb, SlidersHorizontal } from "lucide-react";
import { useGuide } from "@/lib/guideContent";

/** Click a configuration field to see what it changes about the run. */
export default function FieldExplorer() {
  const guide = useGuide();
  const [activeId, setActiveId] = useState("question");

  const field = guide.setup.fields.find((item) => item.id === activeId) || guide.setup.fields[0];

  return (
    <div className="space-y-4">
      <p className="text-[12.5px] text-muted-foreground">{guide.setup.fieldsBody}</p>
      <div className="flex flex-wrap gap-2">
        {guide.setup.fields.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setActiveId(item.id)}
            aria-pressed={item.id === activeId}
            className={`rounded-full border px-3.5 py-2 text-[12.5px] transition-colors ${
              item.id === activeId
                ? "border-primary/30 bg-primary/10 font-medium text-primary"
                : "border-border bg-card text-muted-foreground hover:border-primary/25 hover:text-foreground"
            }`}
          >
            {item.title}
          </button>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl border border-border bg-card p-4">
          <p className="flex items-center gap-1.5 text-[10.5px] uppercase tracking-[0.14em] text-muted-foreground">
            <SlidersHorizontal className="h-3 w-3" />
            {guide.setup.fieldWhat}
          </p>
          <h4 className="mt-2 text-[14px] font-medium tracking-tight">{field.title}</h4>
          <p className="mt-2 text-[12.5px] leading-relaxed text-muted-foreground">{field.what}</p>
        </div>
        <div className="rounded-2xl border border-primary/25 bg-primary/5 p-4">
          <p className="flex items-center gap-1.5 text-[10.5px] uppercase tracking-[0.14em] text-muted-foreground">
            <Lightbulb className="h-3 w-3" />
            {guide.setup.fieldTip}
          </p>
          <p className="mt-2 text-[13px] leading-relaxed text-foreground/90">{field.tip}</p>
        </div>
      </div>
    </div>
  );
}