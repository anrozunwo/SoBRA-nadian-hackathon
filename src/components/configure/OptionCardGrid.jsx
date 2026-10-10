import React from "react";
import { Check } from "lucide-react";

/**
 * Selectable card grid for the research configuration: a large tap target with
 * an icon, the option label and an optional hint. Behaves as a radio group for
 * single-choice fields and as a checkbox group when `multiple` is set.
 */
export default function OptionCardGrid({ options, value, onChange, multiple = false, columns = 3 }) {
  const isSelected = (id) => (multiple ? (value || []).includes(id) : value === id);

  const toggle = (id) => {
    if (!multiple) {
      onChange(id);
      return;
    }
    const current = value || [];
    onChange(current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  };

  const gridClass =
    columns === 1 ? "grid gap-2" : columns === 2 ? "grid gap-2 sm:grid-cols-2" : "grid gap-2 sm:grid-cols-2 lg:grid-cols-3";

  return (
    <div className={gridClass}>
      {options.map((option) => {
        const selected = isSelected(option.id);
        const Icon = option.icon;
        return (
          <button
            key={option.id}
            type="button"
            onClick={() => toggle(option.id)}
            aria-pressed={selected}
            className={`group flex items-start gap-3 rounded-xl border p-3 text-left transition-all duration-200 ${
              selected
                ? "border-primary/50 bg-primary/[0.05] shadow-sm"
                : "border-border bg-card hover:border-primary/25 hover:bg-surface/60"
            }`}
          >
            {Icon && (
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors ${
                  selected ? "bg-primary text-primary-foreground" : "bg-surface text-muted-foreground group-hover:text-foreground"
                }`}
              >
                <Icon className="h-4 w-4" />
              </span>
            )}
            <span className="min-w-0 flex-1">
              <span className={`block text-[12.5px] leading-snug ${selected ? "font-medium text-foreground" : "text-foreground/85"}`}>
                {option.label}
              </span>
              {option.hint && <span className="mt-1 block text-[11.5px] leading-relaxed text-muted-foreground">{option.hint}</span>}
            </span>
            <span
              className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition-colors ${
                selected ? "border-primary bg-primary text-primary-foreground" : "border-border"
              }`}
            >
              {selected && <Check className="h-2.5 w-2.5" strokeWidth={3} />}
            </span>
          </button>
        );
      })}
    </div>
  );
}