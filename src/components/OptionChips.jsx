import React from "react";
import { Check } from "lucide-react";

/**
 * Selectable chip. Used for single-select (radio behaviour) and
 * multi-select field groups throughout the research configuration.
 */
export default function OptionChips({ options, value, onChange, multiple = false, columns = false }) {
  const isSelected = (id) => (multiple ? (value || []).includes(id) : value === id);

  const toggle = (id) => {
    if (!multiple) {
      onChange(id);
      return;
    }
    const current = value || [];
    onChange(current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  };

  return (
    <div className={columns ? "grid grid-cols-2 gap-2 sm:grid-cols-3" : "flex flex-wrap gap-2"}>
      {options.map((option) => {
        const selected = isSelected(option.id);
        return (
          <button
            key={option.id}
            type="button"
            onClick={() => toggle(option.id)}
            aria-pressed={selected}
            className={`group inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-[13px] transition-all duration-200 ${
              selected
                ? "border-primary/40 bg-primary text-primary-foreground shadow-sm"
                : "border-border bg-card text-foreground/80 hover:border-primary/30 hover:bg-surface"
            }`}
          >
            <span
              className={`flex h-3.5 w-3.5 items-center justify-center rounded-full border transition-colors ${
                selected ? "border-primary-foreground/50 bg-primary-foreground/20" : "border-border"
              }`}
            >
              {selected && <Check className="h-2.5 w-2.5" strokeWidth={3} />}
            </span>
            {option.label}
          </button>
        );
      })}
    </div>
  );
}