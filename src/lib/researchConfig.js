import {
  Layers, Hexagon, Droplets, Gauge, Snowflake, Zap, TrendingDown, Telescope,
  Activity, Battery, BatteryFull, BookOpen, CircleCheck, Cpu, FlaskConical, Globe,
  LockOpen, Microscope, Percent, Repeat, SlidersHorizontal, Timer, TrendingUp, Workflow,
} from "lucide-react";

/* Structural research configuration.
   Display text for every id lives in the i18n dictionary (src/lib/i18n.jsx),
   so the same structure serves both English and Simplified Chinese. */

export const RESEARCH_AREAS = [
  {
    id: "cathode_materials",
    icon: Layers,
    subtopics: ["prussian_blue", "prussian_white", "layered_oxide", "polyanionic", "transition_metal_oxide"],
    defaultMetrics: ["specific_capacity", "initial_coulombic_efficiency", "cycle_retention"],
  },
  {
    id: "anode_materials",
    icon: Hexagon,
    subtopics: ["hard_carbon", "soft_carbon", "alloy", "titanium", "conversion"],
    defaultMetrics: ["initial_coulombic_efficiency", "reversible_capacity", "specific_capacity"],
  },
  {
    id: "electrolytes_sei",
    icon: Droplets,
    subtopics: ["carbonate", "ether", "additive", "solid_state"],
    defaultMetrics: ["cycle_retention", "coulombic_efficiency", "specific_capacity"],
  },
  {
    id: "electrochemical_performance",
    icon: Gauge,
    subtopics: ["hard_carbon", "layered_oxide", "prussian_blue", "electrolyte"],
    defaultMetrics: ["specific_capacity", "initial_coulombic_efficiency", "rate_capability", "cycle_retention"],
  },
  {
    id: "low_temperature",
    icon: Snowflake,
    subtopics: ["hard_carbon", "layered_oxide", "prussian_blue", "electrolyte"],
    defaultMetrics: ["specific_capacity", "cycle_retention", "rate_capability"],
  },
  {
    id: "fast_charging",
    icon: Zap,
    subtopics: ["hard_carbon", "polyanionic", "layered_oxide", "electrolyte"],
    defaultMetrics: ["rate_capability", "specific_capacity", "cycle_retention"],
  },
  {
    id: "degradation",
    icon: TrendingDown,
    subtopics: ["layered_oxide", "hard_carbon", "prussian_blue", "electrolyte"],
    defaultMetrics: ["cycle_retention", "cycle_life", "coulombic_efficiency"],
  },
  {
    id: "discovery_gaps",
    icon: Telescope,
    subtopics: ["hard_carbon", "layered_oxide", "prussian_blue", "polyanionic", "alloy"],
    defaultMetrics: ["specific_capacity", "initial_coulombic_efficiency", "cycle_retention"],
  },
];

/* One icon per option id — the ids are structural, the labels are translated. */
export const METRIC_ICONS = {
  specific_capacity: Battery,
  initial_coulombic_efficiency: Percent,
  reversible_capacity: Repeat,
  cycle_life: Timer,
  cycle_retention: TrendingUp,
  rate_capability: Zap,
  energy_density: BatteryFull,
  operating_voltage: Activity,
  coulombic_efficiency: CircleCheck,
};

export const RESEARCH_TYPE_ICONS = {
  experimental: FlaskConical,
  review: BookOpen,
  computational: Cpu,
  characterization: Microscope,
  mechanistic: Workflow,
};

export const OPEN_ACCESS_ICONS = {
  prefer: LockOpen,
  only: Globe,
  any: SlidersHorizontal,
};

export const ANY_SUBTOPIC = "any";

export const METRIC_IDS = [
  "specific_capacity",
  "initial_coulombic_efficiency",
  "reversible_capacity",
  "cycle_life",
  "cycle_retention",
  "rate_capability",
  "energy_density",
  "operating_voltage",
  "coulombic_efficiency",
];

export const RESEARCH_TYPE_IDS = [
  "experimental",
  "review",
  "computational",
  "characterization",
  "mechanistic",
];

export const OPEN_ACCESS_IDS = ["prefer", "only", "any"];

export const OPEN_ACCESS_OPTIONS = [
  { id: "prefer", min: null, max: null },
  { id: "only", min: null, max: null },
  { id: "any", min: null, max: null },
];

/* Numeric ranges only — the labels are translated by id. */
export const TEMPERATURE_OPTIONS = [
  { id: "any", min: null, max: null },
  { id: "below_0", min: null, max: 0 },
  { id: "0_10", min: 0, max: 10 },
  { id: "10_25", min: 10, max: 25 },
  { id: "25_50", min: 25, max: 50 },
  { id: "custom", min: null, max: null },
];

export const DEPTH_IDS = ["quick", "standard", "deep"];

export const EXAMPLE_QUESTIONS = [
  // Cathode materials
  {
    id: "cathodes",
    research_area: "cathode_materials",
    subtopic: "prussian_blue",
    metrics: ["specific_capacity", "cycle_retention"],
  },
  {
    id: "cathode_phase_transitions",
    research_area: "cathode_materials",
    subtopic: "layered_oxide",
    metrics: ["cycle_retention", "specific_capacity", "operating_voltage"],
  },
  {
    id: "polyanionic_stability",
    research_area: "cathode_materials",
    subtopic: "polyanionic",
    metrics: ["operating_voltage", "cycle_life", "rate_capability"],
  },

  // Anode materials
  {
    id: "ice",
    research_area: "anode_materials",
    subtopic: "hard_carbon",
    metrics: ["initial_coulombic_efficiency", "reversible_capacity"],
  },
  {
    id: "hard_carbon_synthesis",
    research_area: "anode_materials",
    subtopic: "hard_carbon",
    metrics: ["specific_capacity", "initial_coulombic_efficiency", "cycle_retention"],
  },
  {
    id: "alloy_anodes_expansion",
    research_area: "anode_materials",
    subtopic: "alloy",
    metrics: ["cycle_retention", "reversible_capacity", "specific_capacity"],
  },

  // Electrolytes & SEI
  {
    id: "electrolytes_cycle_life",
    research_area: "electrolytes_sei",
    subtopic: "carbonate",
    metrics: ["cycle_retention", "coulombic_efficiency"],
  },
  {
    id: "ether_vs_carbonate",
    research_area: "electrolytes_sei",
    subtopic: "ether",
    metrics: ["initial_coulombic_efficiency", "coulombic_efficiency", "cycle_retention"],
  },
  {
    id: "solid_electrolyte_interface",
    research_area: "electrolytes_sei",
    subtopic: "solid_state",
    metrics: ["rate_capability", "operating_voltage", "cycle_retention"],
  },

  // Electrochemical performance
  {
    id: "full_cell_vs_lfp",
    research_area: "electrochemical_performance",
    subtopic: "layered_oxide",
    metrics: ["energy_density", "cycle_retention", "specific_capacity"],
  },
  {
    id: "rate_kinetics_comparison",
    research_area: "electrochemical_performance",
    subtopic: "hard_carbon",
    metrics: ["rate_capability", "specific_capacity", "operating_voltage"],
  },
  {
    id: "mass_loading_impact",
    research_area: "electrochemical_performance",
    subtopic: "electrolyte",
    metrics: ["energy_density", "rate_capability", "cycle_retention"],
  },

  // Low temperature
  {
    id: "low_temperature_gaps",
    research_area: "low_temperature",
    subtopic: "any",
    metrics: ["specific_capacity", "rate_capability"],
  },
  {
    id: "subzero_solvation_kinetics",
    research_area: "low_temperature",
    subtopic: "electrolyte",
    metrics: ["rate_capability", "specific_capacity", "cycle_retention"],
  },
  {
    id: "subzero_anode_kinetics",
    research_area: "low_temperature",
    subtopic: "hard_carbon",
    metrics: ["reversible_capacity", "initial_coulombic_efficiency", "rate_capability"],
  },

  // Fast charging
  {
    id: "fast_charging_plating",
    research_area: "fast_charging",
    subtopic: "hard_carbon",
    metrics: ["rate_capability", "cycle_retention", "coulombic_efficiency"],
  },
  {
    id: "fast_charging_electrodes",
    research_area: "fast_charging",
    subtopic: "polyanionic",
    metrics: ["rate_capability", "specific_capacity", "cycle_retention"],
  },
  {
    id: "fast_ion_conduction",
    research_area: "fast_charging",
    subtopic: "layered_oxide",
    metrics: ["rate_capability", "specific_capacity", "energy_density"],
  },

  // Degradation
  {
    id: "degradation",
    research_area: "degradation",
    subtopic: "layered_oxide",
    metrics: ["cycle_retention", "cycle_life"],
  },
  {
    id: "tm_dissolution_crosstalk",
    research_area: "degradation",
    subtopic: "layered_oxide",
    metrics: ["cycle_life", "cycle_retention", "coulombic_efficiency"],
  },
  {
    id: "high_voltage_microcracking",
    research_area: "degradation",
    subtopic: "layered_oxide",
    metrics: ["cycle_retention", "operating_voltage", "cycle_life"],
  },

  // Discovery gaps
  {
    id: "unexplored_biomass_precursors",
    research_area: "discovery_gaps",
    subtopic: "hard_carbon",
    metrics: ["initial_coulombic_efficiency", "reversible_capacity", "specific_capacity"],
  },
  {
    id: "coin_cell_vs_pouch_cell",
    research_area: "discovery_gaps",
    subtopic: "layered_oxide",
    metrics: ["cycle_retention", "initial_coulombic_efficiency", "energy_density"],
  },
  {
    id: "air_moisture_stability_protocols",
    research_area: "discovery_gaps",
    subtopic: "layered_oxide",
    metrics: ["cycle_retention", "specific_capacity", "initial_coulombic_efficiency"],
  },
];

export const DEMO_CONFIG = {
  research_area: "anode_materials",
  subtopic: "hard_carbon",
  question: "What factors most strongly affect initial Coulombic efficiency of hard-carbon anodes?",
  metrics: ["initial_coulombic_efficiency", "reversible_capacity"],
  temperature: { preset: "any", min: null, max: null },
  publication_years: { from: 2018, to: 2026 },
  research_types: ["experimental", "review"],
  open_access: "prefer",
  depth: "standard",
};

/* ------------------------------------------------------------- accessors */

export function areaById(id) {
  return RESEARCH_AREAS.find((area) => area.id === id) || RESEARCH_AREAS[1];
}

export function areaTitle(id, c) {
  return (c.areas[id] || c.areas.anode_materials).title;
}

export function areaSummary(id, c) {
  return (c.areas[id] || c.areas.anode_materials).summary;
}

export function areaExamples(id, c) {
  return (c.areas[id] || c.areas.anode_materials).examples;
}

export function areaSubtopics(id) {
  return areaById(id).subtopics || [];
}

export function subtopicLabel(areaId, subtopicId, c) {
  if (!subtopicId || subtopicId === "any") return c.subtopics.any;
  return c.subtopics[subtopicId] || subtopicId;
}

export function metricLabels(ids, c) {
  return (ids || []).map((id) => c.metrics[id]).filter(Boolean);
}

export function researchTypeLabels(ids, c) {
  return (ids || []).map((id) => c.researchTypes[id]).filter(Boolean);
}

export function openAccessLabel(id, c) {
  return (c.openAccess[id] || c.openAccess.prefer).label;
}

export function openAccessHint(id, c) {
  return (c.openAccess[id] || c.openAccess.prefer).hint;
}

export function temperatureLabel(temperature, c) {
  if (!temperature) return c.temperatures.any;
  const preset = TEMPERATURE_OPTIONS.find((option) => option.id === temperature.preset);
  if (preset && preset.id !== "custom") return c.temperatures[preset.id] || c.temperatures.any;
  if (temperature.min === null && temperature.max === null) return c.temperatures.any;
  return `${temperature.min ?? "−∞"} – ${temperature.max ?? "+∞"} °C`;
}

export function gapCategoryLabel(category, c) {
  return c.gapCategories[category] || null;
}

export function confidenceLabel(confidence, c) {
  return c.confidence[confidence] || confidence || "";
}

/** Depth metadata with translated title, tagline, scope and bullets. */
export function depthMeta(id, t) {
  const key = DEPTH_IDS.includes(id) ? id : "standard";
  return {
    id: key,
    title: t(`depth.${key}.title`),
    tagline: t(`depth.${key}.tagline`),
    papers: t(`depth.${key}.papers`),
    deep: t(`depth.${key}.deep`),
    bullets: [t(`depth.${key}.b1`), t(`depth.${key}.b2`), t(`depth.${key}.b3`)],
  };
}

/** Example metadata with translated label and question. */
export function exampleMeta(example, c) {
  const entry = c.examples[example.id] || { label: example.id, question: "" };
  return {
    id: example.id,
    label: entry.label,
    question: entry.question,
    research_area: example.research_area,
    subtopic: example.subtopic,
    metrics: example.metrics,
  };
}

export function curatedQuestionsForArea(areaId) {
  return EXAMPLE_QUESTIONS.filter((item) => item.research_area === areaId);
}

export function defaultConfigFor(areaId) {
  const area = areaById(areaId);
  return {
    research_area: area.id,
    subtopic: "any",
    question: "",
    metrics: [...area.defaultMetrics],
    temperature: { preset: "any", min: null, max: null },
    publication_years: { from: 2018, to: 2026 },
    research_types: ["experimental", "review"],
    open_access: "prefer",
    depth: "standard",
  };
}

/* Evidence labels — visually distinct, and never interchangeable.
   Tailwind classes are literal so they survive the build. */
export const LABEL_ORDER = ["FACT", "INFERENCE", "HYPOTHESIS"];

export const LABEL_STYLES = {
  FACT: { className: "border-fact/30 bg-fact-soft text-fact", dot: "bg-fact" },
  INFERENCE: { className: "border-inference/30 bg-inference-soft text-inference", dot: "bg-inference" },
  HYPOTHESIS: { className: "border-hypothesis/30 bg-hypothesis-soft text-hypothesis", dot: "bg-hypothesis" },
};

export const CONFIDENCE_CLASS = {
  high: "text-fact",
  medium: "text-inference",
  low: "text-muted-foreground",
};