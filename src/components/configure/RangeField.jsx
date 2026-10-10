import React from "react";
import * as SliderPrimitive from "@radix-ui/react-slider";

/**
 * Two-handle range control for the numeric windows of a research configuration
 * (test temperature, publication years). It reports the selected [min, max] pair
 * back to its owner and keeps no state of its own.
 */
export default function RangeField({ min, max, step = 1, value, onChange, leftLabel, rightLabel, minThumbLabel, maxThumbLabel }) {
  const current = value || [min, max];

  return (
    <div className="pt-1">
      <SliderPrimitive.Root
        value={current}
        min={min}
        max={max}
        step={step}
        minStepsBetweenThumbs={1}
        onValueChange={onChange}
        className="relative flex h-6 w-full touch-none select-none items-center"
      >
        <SliderPrimitive.Track className="relative h-1.5 w-full grow overflow-hidden rounded-full bg-surface ring-1 ring-border">
          <SliderPrimitive.Range className="absolute h-full rounded-full bg-primary/70" />
        </SliderPrimitive.Track>
        {[minThumbLabel, maxThumbLabel].map((label, index) => (
          <SliderPrimitive.Thumb
            key={label || index}
            aria-label={label}
            className="block h-5 w-5 rounded-full border-2 border-primary/60 bg-background shadow-sm transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
          />
        ))}
      </SliderPrimitive.Root>
      <div className="mt-1.5 flex justify-between text-[10.5px] text-muted-foreground num">
        <span>{leftLabel}</span>
        <span>{rightLabel}</span>
      </div>
    </div>
  );
}