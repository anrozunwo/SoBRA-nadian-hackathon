/**
 * SoBRA research analysis layer: numeric helpers, trend/chart derivation,
 * LLM prompt + response-schema definitions, and evidence row construction.
 * Kept separate from the orchestrator so the pipeline stays readable.
 */

export function num(value) {
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

export function round(value, digits = 1) {
  const n = num(value);
  if (n === null) return null;
  return Number(n.toFixed(digits));
}

export function mean(values) {
  if (!values.length) return null;
  return values.reduce((a, b) => a + b, 0) / values.length;
}

export function median(values) {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

export function pearson(points) {
  if (points.length < 3) return null;
  const xs = points.map((p) => p.x);
  const ys = points.map((p) => p.y);
  const mx = mean(xs);
  const my = mean(ys);
  let sxy = 0;
  let sxx = 0;
  let syy = 0;
  for (let i = 0; i < points.length; i += 1) {
    const dx = xs[i] - mx;
    const dy = ys[i] - my;
    sxy += dx * dy;
    sxx += dx * dx;
    syy += dy * dy;
  }
  if (sxx === 0 || syy === 0) return null;
  return Number((sxy / Math.sqrt(sxx * syy)).toFixed(2));
}

export function unique(values) {
  return Array.from(new Set(values.filter(Boolean)));
}

/** Values a model or provider may return in place of "not reported". */
const PLACEHOLDER_VALUES = new Set([
  "", "null", "none", "n/a", "na", "not reported", "not specified", "unknown",
  "unspecified", "undefined", "nan", "-", "—", "nil",
]);

export function isPlaceholderValue(value) {
  if (value === null || value === undefined) return true;
  return PLACEHOLDER_VALUES.has(String(value).trim().toLowerCase());
}

/** Every numeric measurement column of an extraction record. */
export const METRIC_KEYS = [
  "synthesis_temperature", "electrode_loading", "c_rate", "temperature",
  "specific_capacity", "initial_coulombic_efficiency", "cycle_retention", "cycle_count",
];

/**
 * A zero reading is never a measurement in this literature: no sodium-ion paper
 * reports 0 mAh/g, 0 cycles, 0 % efficiency or a 0 °C carbonisation. Extractors
 * write 0 when they cannot find a value, so it is recorded as "not reported" —
 * otherwise a gap would read as a real result and would enter the averages.
 */
export function metricValue(value) {
  const n = num(value);
  return n === 0 ? null : n;
}

/**
 * Rows extracted before that rule was enforced (or from an older cache) are
 * corrected as they are read, so no stored measurement is rewritten in place.
 */
export function sanitizeStoredExperiment(row) {
  const clean = { ...row };
  let reported = false;
  for (const key of METRIC_KEYS) {
    clean[key] = metricValue(row[key]);
    if (clean[key] !== null) reported = true;
  }
  clean.data_reported = reported;
  return clean;
}

/* ------------------------------------------------------------ chart trends */

/**
 * Chart text is written by us, not by the model, so it is translated here.
 * Figures are never translated: material names, units and paper titles stay
 * exactly as they appear in the source text.
 */
const CHART_TEXT = {
  en: {
    correlationUnknown: "could not be quantified",
    noRelationship: "no clear monotonic relationship",
    positive: "a positive association",
    negative: "a negative association",
    scatterStatement: (count, yLabel, direction, xLabel, r) =>
      `Across ${count} reported experiments, ${yLabel} shows ${direction} with ${xLabel}${r === null ? "" : ` (Pearson r = ${r}, n = ${count})`}. This is a cross-paper association between reported values, not a demonstrated cause.`,
    scatterNote: "Association between independently reported values. Not evidence of causation.",
    barStatement: (groups, groupLabel, values, most, mostCount, yLabel, mean) =>
      `Across ${groups} ${groupLabel} and ${values} reported values, ${most} is the most frequently reported (${mostCount} value${mostCount === 1 ? "" : "s"}, mean ${yLabel} ${mean}). Group means are raw averages of independently reported values, not normalised comparisons.`,
    barNote: "Means of values reported in separate papers. Not a controlled comparison.",
    carbonisationTemperature: "carbonisation temperature (°C)",
    initialCoulombicEfficiency: "initial Coulombic efficiency (%)",
    specificCapacity: "specific capacity (mAh/g)",
    testTemperature: "test temperature (°C)",
    cycleCount: "cycle count",
    capacityRetention: "capacity retention (%)",
    materialFamilies: "material families",
    electrolyteSystems: "electrolyte systems",
    materials: "materials",
    titlePair: (left, right) => `${left} vs ${right}`,
    titleBar: (group, yLabel) => `${group} vs reported ${yLabel}`,
  },
  zh: {
    correlationUnknown: "无法量化",
    noRelationship: "没有明显的单调关系",
    positive: "正相关",
    negative: "负相关",
    scatterStatement: (count, yLabel, direction, xLabel, r) =>
      `在 ${count} 条已报告实验数据中，${yLabel} 与 ${xLabel} 呈${direction}${r === null ? "" : `（Pearson r = ${r}，n = ${count}）`}。这是跨论文报告数值之间的相关性，并非已证实的因果关系。`,
    scatterNote: "各自报告数值之间的相关性，不构成因果证据。",
    barStatement: (groups, groupLabel, values, most, mostCount, yLabel, mean) =>
      `在 ${groups} 类${groupLabel}、${values} 个报告数值中，${most} 出现最多（${mostCount} 个数值，${yLabel} 均值 ${mean}）。分组均值只是各自报告数值的简单平均，并非标准化对比。`,
    barNote: "不同论文各自报告数值的均值，并非受控对比。",
    carbonisationTemperature: "碳化温度 (°C)",
    initialCoulombicEfficiency: "首次库仑效率 (%)",
    specificCapacity: "比容量 (mAh/g)",
    testTemperature: "测试温度 (°C)",
    cycleCount: "循环次数",
    capacityRetention: "容量保持率 (%)",
    materialFamilies: "材料类别",
    electrolyteSystems: "电解液体系",
    materials: "材料",
    titlePair: (left, right) => `${left}与${right}的关系`,
    titleBar: (group, yLabel) => `${group}在报告${yLabel}上的差异`,
  },
};

/** Language of the generated analysis text; source text is never translated. */
function languageRule(config) {
  if (config.language === "zh") {
    return `LANGUAGE
- Write every statement, title and explanation in Simplified Chinese (简体中文).
- Keep material names, chemical formulas, units, numbers and paper titles exactly as they appear in the source text — usually English.
- JSON keys stay in English.`;
  }
  return `LANGUAGE
- Write every statement, title and explanation in English.`;
}

/**
 * Trends and charts are derived deterministically from the extracted records,
 * never generated by the language model, so every plotted point is a real
 * reported value. A chart is only produced when the data actually support it.
 */
export function buildTrends(experiments, language = "en") {
  const trends = [];
  const L = CHART_TEXT[language] || CHART_TEXT.en;

  const scatter = (xKey, yKey, xLabel, yLabel, title) => {
    const points = experiments
      .filter((e) => num(e[xKey]) !== null && num(e[yKey]) !== null)
      .map((e) => ({
        x: num(e[xKey]),
        y: round(num(e[yKey])),
        label: (e.material || e.paper_title || "").slice(0, 60),
        paper_id: e.paper_id,
      }));
    const distinctX = new Set(points.map((p) => p.x)).size;
    if (points.length < 4 || distinctX < 3) return;
    const r = pearson(points);
    const direction = r === null
      ? L.correlationUnknown
      : Math.abs(r) < 0.3
        ? L.noRelationship
        : r > 0
          ? L.positive
          : L.negative;
    trends.push({
      title,
      statement: L.scatterStatement(points.length, yLabel, direction, xLabel, r),
      confidence: points.length >= 8 && r !== null && Math.abs(r) >= 0.5 ? "medium" : "low",
      details: {
        chart: "scatter",
        x_label: xLabel,
        y_label: yLabel,
        points,
        correlation: r,
        sample_size: points.length,
        note: L.scatterNote,
      },
      paper_ids: unique(points.map((p) => p.paper_id)).slice(0, 8),
    });
  };

  const bar = (groupKey, yKey, title, groupLabel, yLabel) => {
    const groups = new Map();
    for (const e of experiments) {
      const group = String(e[groupKey] || "").trim();
      const value = num(e[yKey]);
      // A missing condition is not a category: never plot an empty or
      // placeholder group as if it were a real electrolyte or material.
      if (!group || isPlaceholderValue(group) || value === null) continue;
      if (!groups.has(group)) groups.set(group, { values: [], paperIds: [] });
      const bucket = groups.get(group);
      bucket.values.push(value);
      if (e.paper_id) bucket.paperIds.push(e.paper_id);
    }
    // Each bar keeps its source papers, so a click on the chart can open them.
    const points = Array.from(groups.entries())
      .map(([label, bucket]) => ({
        label: label.length > 34 ? `${label.slice(0, 32)}…` : label,
        value: round(mean(bucket.values)),
        count: bucket.values.length,
        paper_ids: unique(bucket.paperIds),
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);
    const totalPoints = points.reduce((sum, p) => sum + p.count, 0);
    if (points.length < 3 || totalPoints < 4) return;
    const mostReported = points[0];
    trends.push({
      title,
      statement: L.barStatement(points.length, groupLabel, totalPoints, mostReported.label, mostReported.count, yLabel, mostReported.value),
      confidence: totalPoints >= 8 ? "medium" : "low",
      details: {
        chart: "bar",
        x_label: groupLabel,
        y_label: yLabel,
        points,
        sample_size: totalPoints,
        note: L.barNote,
      },
      paper_ids: unique(experiments.filter((e) => num(e[yKey]) !== null).map((e) => e.paper_id)).slice(0, 8),
    });
  };

  scatter(
    "synthesis_temperature", "initial_coulombic_efficiency",
    L.carbonisationTemperature, L.initialCoulombicEfficiency,
    L.titlePair(L.carbonisationTemperature, L.initialCoulombicEfficiency)
  );
  scatter(
    "synthesis_temperature", "specific_capacity",
    L.carbonisationTemperature, L.specificCapacity,
    L.titlePair(L.carbonisationTemperature, L.specificCapacity)
  );
  scatter(
    "temperature", "specific_capacity",
    L.testTemperature, L.specificCapacity,
    L.titlePair(L.testTemperature, L.specificCapacity)
  );
  scatter(
    "cycle_count", "cycle_retention",
    L.cycleCount, L.capacityRetention,
    L.titlePair(L.cycleCount, L.capacityRetention)
  );
  bar(
    "material_category", "specific_capacity",
    L.titleBar(L.materialFamilies, L.specificCapacity), L.materialFamilies, L.specificCapacity
  );
  bar(
    "electrolyte", "cycle_retention",
    L.titleBar(L.electrolyteSystems, L.capacityRetention), L.electrolyteSystems, L.capacityRetention
  );
  bar(
    "material", "initial_coulombic_efficiency",
    L.titleBar(L.materials, L.initialCoulombicEfficiency), L.materials, L.initialCoulombicEfficiency
  );

  return trends.slice(0, 4);
}

/**
 * Charts stored before every bar carried its source papers are re-linked on
 * read: deriving the same charts again from the same records reproduces the
 * same groups, so each stored bar can be matched by its label and given the
 * papers behind it. Stored values and wording are left exactly as they are.
 */
export function relinkBarTrends(experiments, language, insights) {
  const bars = buildTrends(experiments, language).filter((trend) => trend.details && trend.details.chart === "bar");
  if (!bars.length) return insights;
  const idsByTitle = new Map(
    bars.map((trend) => [trend.title, new Map(trend.details.points.map((point) => [point.label, point.paper_ids || []]))])
  );

  return insights.map((insight) => {
    if (insight.kind !== "trend") return insight;
    const details = insight.details || {};
    const points = Array.isArray(details.points) ? details.points : [];
    if (details.chart !== "bar" || !points.length) return insight;
    if (points.every((point) => (point.paper_ids || []).length)) return insight;
    const idsByLabel = idsByTitle.get(insight.title);
    if (!idsByLabel) return insight;

    let changed = false;
    const relinked = points.map((point) => {
      if ((point.paper_ids || []).length || !idsByLabel.has(point.label)) return point;
      const paperIds = idsByLabel.get(point.label);
      if (!paperIds.length) return point;
      changed = true;
      return { ...point, paper_ids: paperIds };
    });
    return changed ? { ...insight, details: { ...details, points: relinked } } : insight;
  });
}

/* ------------------------------------------------------------------ prompts */

export function compactExperimentLine(experiment, index) {
  const bits = [
    `material=${experiment.material || "not reported"}`,
    experiment.synthesis_temperature !== null && experiment.synthesis_temperature !== undefined
      ? `carbonisation=${experiment.synthesis_temperature} C` : null,
    experiment.electrolyte ? `electrolyte=${experiment.electrolyte}` : null,
    experiment.temperature !== null && experiment.temperature !== undefined
      ? `test_temp=${experiment.temperature} C` : null,
    experiment.specific_capacity !== null && experiment.specific_capacity !== undefined
      ? `capacity=${experiment.specific_capacity} mAh/g` : null,
    experiment.initial_coulombic_efficiency !== null && experiment.initial_coulombic_efficiency !== undefined
      ? `ICE=${experiment.initial_coulombic_efficiency} %` : null,
    experiment.cycle_retention !== null && experiment.cycle_retention !== undefined
      ? `retention=${experiment.cycle_retention} %` : null,
    experiment.cycle_count !== null && experiment.cycle_count !== undefined
      ? `cycles=${experiment.cycle_count}` : null,
    experiment.voltage_range ? `voltage=${experiment.voltage_range}` : null,
  ].filter(Boolean);
  return `- ${bits.join(" | ")} | paper="${(experiment.paper_title || "").slice(0, 90)}" (${experiment.paper_year || "n.d."})`;
}

export function extractionPrompt(paperEntries) {
  const blocks = paperEntries.map(({ index, paper }) => `[${index}] TITLE: ${paper.title}
YEAR: ${paper.year || "unknown"} | VENUE: ${paper.venue || "unknown"}
TEXT: ${(paper.abstract || "").slice(0, 1400) || "no abstract available"}`).join("\n\n");

  return `You extract structured experimental data from sodium-ion battery literature. You are given the title, year, venue and abstract of ${paperEntries.length} paper(s).

STRICT RULES
- Report a value ONLY if it is explicitly stated in the text given to you.
- If a value is not stated, return null. Never estimate, interpolate or infer a plausible value.
- Never write 0 in place of a value you could not find. A reported zero does not occur in this literature: for every numeric field below, 0 means "not stated", so return null instead.
- Never invent a paper, material, number or experimental condition.
- Keep units inside the text fields, for example "1 M NaClO4 in EC/PC" or "1200 °C for 2 h".
- Keep every value exactly as the source writes it, usually in English. Never translate a material name, an experimental condition or a unit.
- synthesis_temperature: degrees Celsius, only from an explicit carbonisation, annealing or sintering temperature. Otherwise null.
- initial_coulombic_efficiency and cycle_retention: percent, so 85 means 85%. Otherwise null.
- specific_capacity: mAh/g. Otherwise null.
- c_rate: number, so 0.1 means 0.1C. Otherwise null.
- temperature: degrees Celsius for the cell test temperature. Otherwise null.
- material_category: one of anode, cathode, electrolyte, other.
- data_reported: true only when at least one numeric value above was found.
- source_evidence: a verbatim phrase of at most 200 characters copied from the text that contains the reported values. Empty string when there is none.

Return exactly one object per input paper, in the same order, using the paper_index shown below.

PAPERS
${blocks}`;
}

export const EXTRACTION_SCHEMA = {
  type: "object",
  properties: {
    papers: {
      type: "array",
      items: {
        type: "object",
        properties: {
          paper_index: { type: "number" },
          material: { type: "string" },
          material_category: { type: "string" },
          precursor: { type: "string" },
          synthesis_method: { type: "string" },
          synthesis_temperature: { anyOf: [{ type: "number" }, { type: "null" }] },
          synthesis_duration: { type: "string" },
          atmosphere: { type: "string" },
          electrolyte: { type: "string" },
          electrolyte_concentration: { type: "string" },
          electrode_loading: { anyOf: [{ type: "number" }, { type: "null" }] },
          current_density: { type: "string" },
          c_rate: { anyOf: [{ type: "number" }, { type: "null" }] },
          temperature: { anyOf: [{ type: "number" }, { type: "null" }] },
          specific_capacity: { anyOf: [{ type: "number" }, { type: "null" }] },
          initial_coulombic_efficiency: { anyOf: [{ type: "number" }, { type: "null" }] },
          cycle_retention: { anyOf: [{ type: "number" }, { type: "null" }] },
          cycle_count: { anyOf: [{ type: "number" }, { type: "null" }] },
          voltage_range: { type: "string" },
          source_evidence: { type: "string" },
          data_reported: { type: "boolean" },
        },
        required: ["paper_index", "data_reported"],
      },
    },
  },
  required: ["papers"],
};

export function analysisPrompt(config, experimentLines, paperList) {
  return `You are a scientific analyst working exclusively on sodium-ion batteries. You are analysing structured data extracted from ${paperList.length} papers selected by the researcher. The extraction recorded only values explicitly stated in each paper.

RESEARCH QUESTION
${config.question}

RESEARCH AREA: ${config.research_area_label}
METRICS OF INTEREST: ${config.metric_labels.join(", ") || "not specified"}
PUBLICATION RANGE: ${config.publication_years.from}–${config.publication_years.to}

STRUCTURED EXPERIMENT RECORDS (one line per paper)
${experimentLines.length ? experimentLines.join("\n") : "No numeric values were explicitly reported in the available text of the selected papers."}

SELECTED PAPERS — use these indexes for evidence_paper_indexes
${paperList.slice(0, 60).join("\n")}

RULES
- Use ONLY the data above. Never add outside numbers, materials or papers.
- Never present a proposed direction as an established fact.
- Do not claim causation: these are separately reported values, so write "is associated with", "papers reporting X also report Y" or "co-varies with".
- Every evidence_paper_indexes entry must be an index from the SELECTED PAPERS list above.

${languageRule(config)}

PRODUCE
1. findings: 3 to 6 short statements (maximum 240 characters each) describing what the pooled data shows for the researcher's question. Each carries the indexes of the papers that support it and a confidence of high, medium or low. Use high only when the same direction appears in five or more independent papers.
2. contradictions: only statements where the referenced papers genuinely disagree, for example opposite directions of effect or one paper reporting a benefit that others report as a limitation. Return an empty array when the data do not conflict.
3. insufficient: topics from the researcher's metrics that the extracted data cannot support at all, written as "Insufficient evidence to conclude: <topic>".`;
}

export const ANALYSIS_SCHEMA = {
  type: "object",
  properties: {
    findings: {
      type: "array",
      items: {
        type: "object",
        properties: {
          statement: { type: "string" },
          evidence_paper_indexes: { type: "array", items: { type: "number" } },
          confidence: { type: "string" },
        },
        required: ["statement"],
      },
    },
    contradictions: {
      type: "array",
      items: {
        type: "object",
        properties: {
          statement: { type: "string" },
          evidence_paper_indexes: { type: "array", items: { type: "number" } },
          confidence: { type: "string" },
        },
        required: ["statement"],
      },
    },
    insufficient: { type: "array", items: { type: "string" } },
  },
  required: ["findings"],
};

export function gapPrompt(config, experimentLines, paperList, findingStatements) {
  return `You identify research gaps in sodium-ion battery literature. You work from structured data extracted from ${paperList.length} papers and from findings derived from that data.

RESEARCH AREA: ${config.research_area_label}
RESEARCH QUESTION: ${config.question}
METRICS OF INTEREST: ${config.metric_labels.join(", ") || "not specified"}

EXTRACTED EXPERIMENT RECORDS
${experimentLines.length ? experimentLines.join("\n") : "No numeric values were explicitly reported in the available text."}

ANALYSED PAPERS
${paperList.join("\n")}

DERIVED FINDINGS
${findingStatements.length ? findingStatements.map((f) => `- ${f}`).join("\n") : "- none"}

TASK
Identify 3 to 5 research gaps. Every gap must be grounded in the data above: a material family that appears rarely, a parameter range barely covered, a measurement the papers do not report, an unresolved conflict, or a comparison the literature never makes. Never invent a gap the data do not support.

Return for each:
- title: short label, maximum 70 characters
- statement: one or two sentences, maximum 260 characters, describing what is missing and why it matters, citing paper indexes in square brackets where relevant
- category: one of underexplored_material, underexplored_parameters, missing_measurements, conflicting_literature, insufficient_comparisons
- evidence_paper_indexes: indexes of the papers that support the gap
- confidence: high, medium or low

${languageRule(config)}`;
}

export const GAP_SCHEMA = {
  type: "object",
  properties: {
    gaps: {
      type: "array",
      items: {
        type: "object",
        properties: {
          title: { type: "string" },
          statement: { type: "string" },
          category: { type: "string" },
          evidence_paper_indexes: { type: "array", items: { type: "number" } },
          confidence: { type: "string" },
        },
        required: ["title", "statement"],
      },
    },
  },
  required: ["gaps"],
};

export function opportunityPrompt(config, experimentLines, findingStatements, gapStatements) {
  return `You propose next research directions for sodium-ion battery research. Everything you write is a proposal, never an established result.

RESEARCH QUESTION: ${config.question}
RESEARCH AREA: ${config.research_area_label}
METRICS OF INTEREST: ${config.metric_labels.join(", ") || "not specified"}

STRUCTURED EXPERIMENT DATA
${experimentLines.length ? experimentLines.join("\n") : "No numeric values were explicitly reported in the available text."}

DERIVED FINDINGS
${findingStatements.length ? findingStatements.map((f) => `- ${f}`).join("\n") : "- none"}

DETECTED GAPS
${gapStatements.length ? gapStatements.map((g) => `- ${g}`).join("\n") : "- none"}

TASK
Propose 3 to 5 research opportunities. Each must follow from the evidence above and must be testable.

Return for each:
- title: short label, maximum 80 characters
- why_it_matters: maximum 240 characters
- existing_evidence: what the analysed literature already shows that motivates this direction, maximum 240 characters
- what_is_unknown: the specific open question the direction addresses, maximum 200 characters
- suggested_experiment: a concrete experiment someone could run, maximum 240 characters
- confidence: high, medium or low

Never claim that a proposed outcome is known or expected to hold.

${languageRule(config)}`;
}

export const OPPORTUNITY_SCHEMA = {
  type: "object",
  properties: {
    opportunities: {
      type: "array",
      items: {
        type: "object",
        properties: {
          title: { type: "string" },
          why_it_matters: { type: "string" },
          existing_evidence: { type: "string" },
          what_is_unknown: { type: "string" },
          suggested_experiment: { type: "string" },
          confidence: { type: "string" },
        },
        required: ["title"],
      },
    },
  },
  required: ["opportunities"],
};

/* ----------------------------------------------------------------- evidence */

/** One evidence row per supporting paper, keeping the claim traceable to its source. */
export function buildEvidenceRows({ projectId, insightId, paperIds, label, confidence, paperById, experimentByPaper }) {
  const rows = [];
  for (const paperId of unique(paperIds).slice(0, 8)) {
    const paper = paperById.get(paperId);
    if (!paper) continue;
    const experiment = experimentByPaper.get(paperId);
    const hasValues = !!(experiment && experiment.source_evidence && experiment.data_reported);
    const evidenceText = hasValues
      ? experiment.source_evidence
      : (paper.abstract ? `Abstract: ${paper.abstract.slice(0, 240)}` : "Full-text evidence unavailable.");
    rows.push({
      project_id: projectId,
      insight_id: insightId,
      paper_id: paper.id,
      paper_title: paper.title,
      authors: paper.authors || "",
      year: paper.year || null,
      doi: paper.doi || "",
      url: paper.url || (paper.doi ? `https://doi.org/${paper.doi}` : ""),
      venue: paper.venue || "",
      evidence_text: String(evidenceText).slice(0, 400),
      section: hasValues ? "Reported values (available text)" : "Abstract and metadata",
      label,
      confidence,
      full_text_available: false,
    });
  }
  return rows;
}