import React from "react";

/**
 * SoBRA wordmark — a simple designer-typography lockup in the display serif:
 * "So" in medium, "BRA" in bold, both in the brand (teal) color. No inverted
 * tiles, no background blocks. `wordmark` toggles the size used on the
 * expanded vs collapsed rail.
 */
export default function BrandMark({ size = 34, wordmark = true, className = "" }) {
  const fs = Math.round(size * (wordmark ? 0.72 : 0.6));
  return (
    <span
      className={`inline-flex select-none items-baseline font-display leading-none text-primary ${className}`}
      style={{ fontSize: fs, letterSpacing: "-0.025em" }}
      aria-label="SoBRA"
      role="img"
    >
      <span className="font-medium">So</span>
      <span className="font-bold">BRA</span>
    </span>
  );
}