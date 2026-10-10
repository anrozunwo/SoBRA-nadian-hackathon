import React from "react";
import { Check } from "lucide-react";
import { Image } from "@/components/ui/image";
import { RESEARCH_AREAS, areaTitle, areaSummary } from "@/lib/researchConfig";
import { areaImage } from "@/lib/areaImages";
import { useI18n } from "@/lib/i18n";

/** The eight research areas, each illustrated, as one selectable gallery. */
export default function AreaGallery({ value, onChange }) {
  const { c } = useI18n();

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {RESEARCH_AREAS.map((area) => {
        const selected = area.id === value;
        return (
          <button
            key={area.id}
            type="button"
            onClick={() => onChange(area.id)}
            aria-pressed={selected}
            className={`group flex h-full flex-col overflow-hidden rounded-2xl border text-left transition-all duration-300 ${
              selected
                ? "border-primary/50 ring-2 ring-primary/15"
                : "border-border hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md"
            }`}
          >
            <span className="relative block aspect-[4/3] w-full bg-surface">
              <Image
                src={areaImage(area.id)}
                alt=""
                className="h-full w-full object-cover"
                fittingType="fill"
              />
              {selected && (
                <span className="absolute right-2 top-2 inline-flex h-5 w-5 items-center justify-center rounded-full bg-primary text-primary-foreground">
                  <Check className="h-3 w-3" strokeWidth={3} />
                </span>
              )}
            </span>
            <span className="flex flex-1 flex-col p-2.5">
              <span className="text-[12.5px] font-medium leading-snug tracking-tight">
                {areaTitle(area.id, c)}
              </span>
              <span className="mt-1 hidden text-[11px] leading-relaxed text-muted-foreground sm:block">
                {areaSummary(area.id, c)}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}