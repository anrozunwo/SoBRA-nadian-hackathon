const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import {
  PROVIDER_IDS, PROVIDER_LABELS, searchPapers, hydrateByDoi, dedupeAndMerge, rankPapers,
} from '../../shared/literature.ts';
import {
  num, round, median, compactExperimentLine, buildTrends, buildEvidenceRows, isPlaceholderValue,
  extractionPrompt, EXTRACTION_SCHEMA, analysisPrompt, ANALYSIS_SCHEMA,
  gapPrompt, GAP_SCHEMA, opportunityPrompt, OPPORTUNITY_SCHEMA, unique,
  METRIC_KEYS, metricValue, sanitizeStoredExperiment, relinkBarTrends,
} from '../../shared/researchAnalysis.ts';

/* ------------------------------------------------------------------ constants */

const STAGE_DEFS = [
  { key: "scope", label: "Research scope validated" },
  { key: "queries", label: "Search strategy generated" },
  { key: "literature", label: "Literature discovered" },
  { key: "dedup", label: "Papers deduplicated and ranked" },
  { key: "extract", label: "Extracting experimental data" },
  { key: "analyze", label: "Analyzing relationships" },
  { key: "gaps", label: "Detecting research gaps" },
  { key: "hypotheses", label: "Generating research opportunities" },
];
const ORDER = STAGE_DEFS.map((s) => s.key);

const DEPTH_BUDGET = {
  quick: { papers: 14, deep: 5, batch: 5, query_count: 3, label: "10–15 papers", deep_label: "top 5 papers for deep extraction" },
  standard: { papers: 40, deep: 12, batch: 6, query_count: 4, label: "30–50 papers", deep_label: "top 10–15 papers for deep extraction" },
  deep: { papers: 90, deep: 25, batch: 8, query_count: 5, label: "75–100 papers", deep_label: "top 20–30 papers for deep extraction" },
};

/** Extracted values are reused across runs for this long before being refreshed. */
const EXTRACTION_CACHE_DAYS = 180;

const AREA_LABELS = {
  cathode_materials: "Cathode Materials",
  anode_materials: "Anode Materials",
  electrolytes_sei: "Electrolytes & SEI",
  electrochemical_performance: "Electrochemical Performance",
  low_temperature: "Low-Temperature Performance",
  fast_charging: "Fast Charging & Rate Capability",
  degradation: "Degradation & Failure Mechanisms",
  discovery_gaps: "Materials Discovery & Research Gaps",
};

const METRIC_LABELS = {
  specific_capacity: "specific capacity",
  initial_coulombic_efficiency: "initial Coulombic efficiency",
  reversible_capacity: "reversible capacity",
  rate_capability: "rate capability",
  cycle_retention: "cycle retention",
  cycle_life: "cycle life",
  energy_density: "energy density",
  operating_voltage: "operating voltage",
  coulombic_efficiency: "Coulombic efficiency",
};

const REJECT_MESSAGE =
  "This research assistant is focused on AI-assisted scientific research for sodium-ion batteries. Please choose a sodium-ion battery research topic.";

const SODIUM_TERMS = ["sodium", "na-ion", "na ion", "naion", "nax", "na+", "sib", "sibs", "prussian", "nasicon", "nascion", "sodiation", "na3v2", "hard carbon", "hard-carbon", "钠", "普鲁士蓝", "层状氧化物", "聚阴离子"];
const BATTERY_TERMS = ["battery", "batteries", "cathode", "anode", "electrode", "electrolyte", "coulombic", "capacity", "voltage", "energy density", "cycle", "degradation", "intercalation", "sei", "carbonization", "carbonisation", "layered oxide", "polyanion", "energy storage", "electrochem", "cell", "电池", "负极", "正极", "电解液", "硬碳", "软碳", "容量", "库仑效率", "循环", "倍率", "能量密度", "电压", "衰减", "储能", "电化学"];

/* -------------------------------------------------------------------- helpers */

function clampYear(value, lo, hi) {
  const n = num(value);
  if (n === null) return null;
  return Math.min(hi, Math.max(lo, Math.round(n)));
}

function chunks(array, size) {
  const out = [];
  for (let i = 0; i < array.length; i += size) out.push(array.slice(i, i + size));
  return out;
}

function baseStages(doneKeys) {
  const done = new Set(doneKeys);
  let runningAssigned = false;
  return STAGE_DEFS.map((s) => {
    if (done.has(s.key)) return { key: s.key, label: s.label, status: "done" };
    if (!runningAssigned) {
      runningAssigned = true;
      return { key: s.key, label: s.label, status: "running" };
    }
    return { key: s.key, label: s.label, status: "pending" };
  });
}

function progressOf(stages, sub = 0) {
  const done = stages.filter((s) => s.status === "done").length;
  return Math.min(99, Math.round(((done + Math.max(0, Math.min(0.95, sub))) / STAGE_DEFS.length) * 100));
}

function doneThrough(stageKey) {
  return ORDER.slice(0, ORDER.indexOf(stageKey) + 1);
}

function normalizeConfig(raw) {
  const depth = raw && Object.keys(DEPTH_BUDGET).includes(raw.depth) ? raw.depth : "standard";
  const from = clampYear(raw && raw.publication_years && raw.publication_years.from, 1990, 2035) || 2018;
  const to = clampYear(raw && raw.publication_years && raw.publication_years.to, 1990, 2035) || new Date().getFullYear() + 1;
  const metrics = Array.isArray(raw && raw.metrics) ? raw.metrics.filter((m) => METRIC_LABELS[m]) : [];
  return {
    research_area: (raw && raw.research_area) || "anode_materials",
    research_area_label: AREA_LABELS[(raw && raw.research_area) || ""] || "Sodium-ion batteries",
    subtopic: (raw && raw.subtopic) || "any",
    question: String((raw && raw.question) || "").trim().slice(0, 600),
    metrics,
    metric_labels: metrics.map((m) => METRIC_LABELS[m]),
    temperature: {
      min: num(raw && raw.temperature && raw.temperature.min),
      max: num(raw && raw.temperature && raw.temperature.max),
    },
    publication_years: { from: Math.min(from, to), to: Math.max(from, to) },
    research_types: Array.isArray(raw && raw.research_types) && raw.research_types.length
      ? raw.research_types
      : ["experimental", "review"],
    open_access: ["prefer", "only", "any"].includes(raw && raw.open_access) ? raw.open_access : "prefer",
    // Analysis and opportunity text follow the interface language. Extracted
    // values and search queries stay English, because the sources are English.
    language: (raw && raw.language) === "zh" ? "zh" : "en",
    depth,
    budget: DEPTH_BUDGET[depth],
  };
}

function scopeGuard(config) {
  const question = config.question.toLowerCase();
  const sodiumHits = SODIUM_TERMS.filter((t) => question.includes(t)).length;
  const batteryHits = BATTERY_TERMS.filter((t) => question.includes(t)).length;
  return { accepted: config.question.length >= 8 && (sodiumHits >= 1 || batteryHits >= 1) };
}

async function invokeLLM(base44, prompt, schema) {
  return await db.asServiceRole.integrations.Core.InvokeLLM({ prompt, response_json_schema: schema });
}

/* ------------------------------------------------------------- literature I/O */

async function searchWithCache(base44, provider, query, filters) {
  const cacheKey = `${provider}::${query.toLowerCase().trim()}::${filters.fromYear || ''}-${filters.toYear || ''}::${filters.limit}`;
  const cached = await db.asServiceRole.entities.LiteratureCache.filter({ cache_key: cacheKey }, '-created_date', 1);
  if (cached.length) {
    const ageDays = (Date.now() - new Date(cached[0].fetched_at || cached[0].created_date).getTime()) / 86400000;
    if (ageDays < 30) return cached[0].payload || [];
  }
  const results = await searchPapers(provider, query, filters);
  await db.asServiceRole.entities.LiteratureCache.create({
    cache_key: cacheKey,
    provider,
    query,
    filters,
    payload: results,
    paper_count: results.length,
    fetched_at: new Date().toISOString(),
  });
  return results;
}

async function upsertCandidatePapers(base44, papers, projectId) {
  const keys = papers.map((p) => p.dedup_key);
  const existing = [];
  for (const chunk of chunks(keys, 40)) {
    const found = await db.asServiceRole.entities.Paper.filter({ dedup_key: { $in: chunk } });
    existing.push(...found);
  }
  const existingKeys = new Set(existing.map((p) => p.dedup_key));
  const toCreate = papers
    .filter((p) => !existingKeys.has(p.dedup_key))
    .map((p) => ({
      dedup_key: p.dedup_key,
      doi: p.doi || "",
      title: p.title,
      abstract: p.abstract || "",
      year: p.year || null,
      authors: p.authors || "",
      first_author: p.first_author || "",
      venue: p.venue || "",
      citations: p.citations || 0,
      open_access: !!p.open_access,
      pdf_url: p.pdf_url || "",
      url: p.url || (p.doi ? `https://doi.org/${p.doi}` : ""),
      paper_type: p.paper_type || "article",
      providers: p.providers || [],
      relevance: p.relevance || 0,
      full_text_available: false,
      is_seed: false,
      project_ids: [projectId],
    }));
  if (toCreate.length) await db.asServiceRole.entities.Paper.bulkCreate(toCreate);

  const relevanceByKey = new Map(papers.map((p) => [p.dedup_key, p.relevance || 0]));
  const relink = existing
    .filter((p) => !(p.project_ids || []).includes(projectId))
    .map((p) => {
      const relevance = relevanceByKey.get(p.dedup_key) || 0;
      const patch = {
        id: p.id,
        project_ids: Array.from(new Set([...(p.project_ids || []), projectId])),
      };
      if (relevance > (p.relevance || 0)) patch.relevance = relevance;
      return patch;
    });
  if (relink.length) {
    for (const chunk of chunks(relink, 100)) await db.asServiceRole.entities.Paper.bulkUpdate(chunk);
  }
}

function pickSeedCandidates(seedRecords, config, limit) {
  const terms = [config.research_area, config.subtopic, ...config.metrics, ...config.question.toLowerCase().split(/\s+/)]
    .filter((t) => t && String(t).length > 3)
    .map((t) => String(t).toLowerCase());
  return seedRecords
    .map((seed) => {
      const text = `${seed.title} ${seed.abstract} ${(seed.topics || []).join(" ")}`.toLowerCase();
      let score = 0;
      for (const term of terms) if (text.includes(term)) score += 1;
      if ((seed.topics || []).includes(config.research_area)) score += 2;
      return { score, seed };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ seed }) => ({
      dedup_key: seed.dedup_key || `doi:${String(seed.doi || "").toLowerCase()}`,
      doi: seed.doi,
      title: seed.title,
      abstract: seed.abstract,
      year: seed.year,
      authors: seed.authors,
      first_author: seed.first_author,
      venue: seed.venue,
      citations: seed.citations || 0,
      open_access: !!seed.open_access,
      pdf_url: seed.pdf_url || "",
      url: seed.url || "",
      paper_type: seed.paper_type || "article",
      providers: ["seed"],
    }));
}

/* ----------------------------------------------------------- insight writing */

/**
 * Creates insight rows, then one evidence row per supporting paper, so every
 * claim in the report can be traced back to the literature it came from.
 */
async function persistInsights(base44, projectId, rows, paperIdLists, labelLists, confidenceLists, paperById, experimentByPaper) {
  if (!rows.length) return [];
  const created = await db.asServiceRole.entities.ResearchInsight.bulkCreate(rows);

  const evidenceRows = [];
  created.forEach((insight, index) => {
    evidenceRows.push(...buildEvidenceRows({
      projectId,
      insightId: insight.id,
      paperIds: (paperIdLists[index] || []).map((id) => (paperById.has(id) ? id : paperById.get(id) || id)),
      label: labelLists[index],
      confidence: confidenceLists[index],
      paperById,
      experimentByPaper,
    }));
  });

  if (evidenceRows.length) {
    const createdEvidence = await db.asServiceRole.entities.Evidence.bulkCreate(evidenceRows);
    const byInsight = new Map();
    for (const evidence of createdEvidence) {
      if (!evidence || !evidence.insight_id) continue;
      byInsight.set(evidence.insight_id, [...(byInsight.get(evidence.insight_id) || []), evidence.id]);
    }
    const updates = Array.from(byInsight.entries()).map(([id, ids]) => ({ id, evidence_ids: ids, source_count: ids.length }));
    if (updates.length) await db.asServiceRole.entities.ResearchInsight.bulkUpdate(updates);
  }

  return created;
}

/* -------------------------------------------------------------- stage runners */

async function runQueriesStage(base44, project) {
  const config = project.config;
  const prompt = `You are the search strategist for SoBRA, a research assistant that works only on sodium-ion batteries.

RESEARCHER CONFIGURATION
- Research area: ${config.research_area_label}
- Material / subtopic: ${config.subtopic}
- Research question: ${config.question}
- Performance metrics of interest: ${config.metric_labels.join(", ") || "not specified"}
- Publication years: ${config.publication_years.from}–${config.publication_years.to}
- Research types: ${config.research_types.join(", ")}

TASK
1. Confirm the request is a scientific literature-research question about sodium-ion batteries, sodium-ion battery materials, sodium-ion electrochemistry or sodium-ion energy storage. If it is about something else, set accepted to false and give one short reason.
2. If accepted, produce 4 to 5 keyword search queries for Crossref, OpenAlex and Semantic Scholar. Each query is 3 to 8 plain words, no boolean operators, no quotes, no field tags. Include the core material term and, where relevant, the performance metric. Vary the angle: one material-focused, one metric-focused, one mechanism-focused, one on the researcher's exact question.
3. In "focus", state in one sentence what the investigation concentrates on, written in ${config.language === "zh" ? "Simplified Chinese (简体中文)" : "English"}. The queries themselves stay English, because the literature APIs are English-indexed.`;

  const schema = {
    type: "object",
    properties: {
      accepted: { type: "boolean" },
      reason: { type: "string" },
      focus: { type: "string" },
      queries: { type: "array", items: { type: "string" } },
    },
    required: ["accepted", "queries"],
  };

  let result = null;
  try {
    result = await invokeLLM(base44, prompt, schema);
  } catch (error) {
    result = null;
  }

  if (result && result.accepted === false) {
    await db.asServiceRole.entities.ResearchProject.update(project.id, {
      status: "failed",
      error: result.reason ? `${REJECT_MESSAGE} (${result.reason})` : REJECT_MESSAGE,
      stages: baseStages(doneThrough("scope")),
      stage: "queries",
      progress: 5,
    });
    return;
  }

  const fallbackQueries = [
    `${config.subtopic === "any" ? "" : config.subtopic} sodium-ion battery`,
    `sodium-ion battery ${config.metric_labels[0] || "electrochemical performance"}`,
    `${config.subtopic === "any" ? config.research_area_label.toLowerCase() : config.subtopic} sodium storage mechanism`,
    config.question.split(" ").slice(0, 9).join(" "),
  ].filter((q) => q.trim().length > 6).slice(0, config.budget.query_count);

  const queries = (result && Array.isArray(result.queries) ? result.queries : [])
    .map((q) => String(q).trim().replace(/\s+/g, " "))
    .filter((q) => q.length > 5 && q.length < 140 && !/[?"()[\]{}]/.test(q))
    .slice(0, config.budget.query_count);

  const stages = baseStages(doneThrough("queries"));
  await db.asServiceRole.entities.ResearchProject.update(project.id, {
    queries: queries.length >= 2 ? queries : fallbackQueries,
    focus: (result && result.focus) || `Focused literature investigation of ${config.research_area_label.toLowerCase()} for sodium-ion batteries.`,
    stages,
    stage: "literature",
    progress: progressOf(stages),
  });
}

async function runLiteratureStage(base44, project) {
  const config = project.config;
  const queries = project.queries && project.queries.length ? project.queries : [config.question.slice(0, 120)];
  const filters = {
    fromYear: config.publication_years.from,
    toYear: config.publication_years.to,
    limit: config.depth === "deep" ? 25 : 20,
  };

  const tasks = [];
  for (const query of queries) for (const provider of PROVIDER_IDS) tasks.push({ query, provider });

  const lists = [];
  const notes = [];
  const usedProviders = new Set();

  for (const batch of chunks(tasks, 6)) {
    const settled = await Promise.allSettled(batch.map((t) => searchWithCache(base44, t.provider, t.query, filters)));
    settled.forEach((outcome, index) => {
      const { provider, query } = batch[index];
      if (outcome.status === "fulfilled") {
        if (outcome.value.length) {
          lists.push(outcome.value);
          usedProviders.add(provider);
        }
      } else {
        const note = `${PROVIDER_LABELS[provider] || provider} unavailable for "${query.slice(0, 48)}" (${(outcome.reason && outcome.reason.message) || "request failed"})`;
        if (!notes.includes(note)) notes.push(note);
      }
    });
  }

  const merged = dedupeAndMerge(lists);
  const warnings = [];
  let seedCandidates = [];

  // Deep extraction needs abstract text. When the live providers return little
  // usable text (or are rate-limited), the seeded reference corpus tops the
  // analysed set up so the investigation still works from real literature.
  const usableText = merged.filter((paper) => (paper.abstract || "").length > 120).length;
  if (merged.length < 5 || usableText < config.budget.deep) {
    const seeds = await db.asServiceRole.entities.Paper.filter({ is_seed: true }, "-citations", 200);
    seedCandidates = pickSeedCandidates(seeds, config, Math.max(config.budget.papers, 12));
    if (seedCandidates.length) {
      warnings.push(
        merged.length < 5
          ? "Live literature providers returned limited results, so the seeded sodium-ion reference corpus was used to complete this investigation."
          : "Live providers returned few papers with usable abstract text for this configuration, so the seeded sodium-ion reference corpus was added to the analysed set."
      );
      usedProviders.add("seed");
    }
  }

  const ranked = rankPapers(merged.concat(seedCandidates), config).ranked;
  if (ranked.length) {
    for (const chunk of chunks(ranked, 60)) await upsertCandidatePapers(base44, chunk, project.id);
  }

  if (!ranked.length) {
    await db.asServiceRole.entities.ResearchProject.update(project.id, {
      status: "complete",
      papers_found: 0,
      papers_analyzed: 0,
      notes: "No sufficiently relevant literature was found for this configuration. Try broadening the material, date range, or research scope.",
      stages: STAGE_DEFS.map((s) => ({ key: s.key, label: s.label, status: "done" })),
      stage: "hypotheses",
      progress: 100,
      completed_at: new Date().toISOString(),
      provider_notes: notes,
      providers_used: Array.from(usedProviders),
      warnings,
    });
    return;
  }

  const stages = baseStages(doneThrough("literature"));
  await db.asServiceRole.entities.ResearchProject.update(project.id, {
    papers_found: ranked.length,
    stages,
    stage: "dedup",
    progress: progressOf(stages),
    provider_notes: notes,
    providers_used: Array.from(usedProviders),
    warnings,
  });
}

async function runDedupStage(base44, project) {
  const config = project.config;
  let candidates = await db.asServiceRole.entities.Paper.filter({ project_ids: project.id }, "-relevance", 100);

  if (config.open_access === "only" && candidates.length) {
    const openOnly = candidates.filter((p) => p.open_access);
    candidates = openOnly.length >= 5
      ? openOnly
      : openOnly.concat(candidates.filter((p) => !p.open_access).slice(0, 5));
  }

  // Batch hydration of abstracts missing from the search metadata (one request).
  const needsAbstract = candidates.filter((p) => (p.abstract || "").length < 120 && p.doi).slice(0, 50);
  if (needsAbstract.length) {
    try {
      const hydrated = await hydrateByDoi(needsAbstract.map((p) => p.doi));
      const byDoi = new Map(hydrated.map((h) => [String(h.doi || "").toLowerCase(), h]));
      const updates = [];
      for (const paper of needsAbstract) {
        const match = byDoi.get(String(paper.doi || "").toLowerCase());
        if (!match) continue;
        updates.push({
          id: paper.id,
          abstract: match.abstract || paper.abstract,
          open_access: match.open_access || paper.open_access,
          pdf_url: match.pdf_url || paper.pdf_url,
          citations: match.citations || paper.citations,
        });
      }
      if (updates.length) await db.asServiceRole.entities.Paper.bulkUpdate(updates);
    } catch (error) {
      // hydration is an optimisation only; ranking continues with available metadata
    }
  }

  const selected = candidates.slice(0, config.budget.papers);
  const selectedIds = new Set(selected.map((p) => p.id));
  const rankUpdates = selected.map((p, index) => ({ id: p.id, rank: index + 1, relevance: p.relevance || 0 }));
  // A rank belongs to one run: papers cached from an earlier project must not be
  // picked up by this project's deep-extraction stage.
  for (const candidate of candidates) {
    if (!selectedIds.has(candidate.id) && candidate.rank) rankUpdates.push({ id: candidate.id, rank: 0 });
  }
  if (rankUpdates.length) await db.asServiceRole.entities.Paper.bulkUpdate(rankUpdates);

  const stages = baseStages(doneThrough("dedup"));
  await db.asServiceRole.entities.ResearchProject.update(project.id, {
    papers_found: Math.max(project.papers_found || 0, candidates.length),
    papers_selected: selected.length,
    papers_analyzed: selected.length,
    extraction_total: Math.min(config.budget.deep, selected.length),
    cursor: 0,
    stages,
    stage: selected.length ? "extract" : "analyze",
    progress: progressOf(stages),
  });
}

function buildExperimentRow(projectId, paper, extracted) {
  // Placeholders such as the literal string "null" are stored as empty, and a
  // zero reading is stored as "not reported", so the table, overview and charts
  // show a genuine gap instead of a fake category or a fake measurement.
  const str = (value) => {
    if (value === null || value === undefined) return "";
    const text = String(value).trim();
    return isPlaceholderValue(text) ? "" : text;
  };
  const row = {
    project_id: projectId,
    paper_id: paper.id,
    paper_title: paper.title,
    paper_year: paper.year || null,
    paper_doi: paper.doi || "",
    material: str(extracted && extracted.material),
    material_category: str(extracted && extracted.material_category),
    precursor: str(extracted && extracted.precursor),
    synthesis_method: str(extracted && extracted.synthesis_method),
    synthesis_temperature: metricValue(extracted && extracted.synthesis_temperature),
    synthesis_duration: str(extracted && extracted.synthesis_duration),
    atmosphere: str(extracted && extracted.atmosphere),
    electrolyte: str(extracted && extracted.electrolyte),
    electrolyte_concentration: str(extracted && extracted.electrolyte_concentration),
    electrode_loading: metricValue(extracted && extracted.electrode_loading),
    current_density: str(extracted && extracted.current_density),
    c_rate: metricValue(extracted && extracted.c_rate),
    temperature: metricValue(extracted && extracted.temperature),
    specific_capacity: metricValue(extracted && extracted.specific_capacity),
    initial_coulombic_efficiency: metricValue(extracted && extracted.initial_coulombic_efficiency),
    cycle_retention: metricValue(extracted && extracted.cycle_retention),
    cycle_count: metricValue(extracted && extracted.cycle_count),
    voltage_range: str(extracted && extracted.voltage_range),
    source_evidence: str(extracted && extracted.source_evidence).slice(0, 400),
    data_reported: false,
    full_text_available: false,
  };
  // "Reported" means at least one numeric measurement survived: an extraction
  // that claims data while returning only placeholders is not taken at its word.
  row.data_reported = METRIC_KEYS.some((key) => row[key] !== null);
  return row;
}

/** Values extracted in an earlier run are reused, so a re-run only pays for papers it has not read yet. */
async function loadCachedExtractions(base44, keys) {
  const usable = keys.filter(Boolean);
  const map = new Map();
  if (!usable.length) return map;
  try {
    const found = await db.asServiceRole.entities.ExtractionCache.filter(
      { cache_key: { $in: usable } }, "-extracted_at", 200
    );
    for (const row of found) {
      if (!row.payload || map.has(row.cache_key)) continue;
      const ageDays = (Date.now() - new Date(row.extracted_at || row.created_date).getTime()) / 86400000;
      if (ageDays < EXTRACTION_CACHE_DAYS) map.set(row.cache_key, row.payload);
    }
  } catch (error) {
    // the cache is an optimisation only; extraction continues without it
  }
  return map;
}

async function cacheExtractions(base44, papers, byIndex) {
  const rows = [];
  papers.forEach((paper, index) => {
    const payload = byIndex.get(index);
    if (!payload || !paper.dedup_key) return;
    rows.push({
      cache_key: paper.dedup_key,
      doi: paper.doi || "",
      title: paper.title || "",
      payload,
      data_reported: !!payload.data_reported,
      extracted_at: new Date().toISOString(),
    });
  });
  if (!rows.length) return;
  try {
    await db.asServiceRole.entities.ExtractionCache.bulkCreate(rows);
  } catch (error) {
    // extraction is already stored on the project; a failed cache write is not fatal
  }
}

async function runExtractStage(base44, project) {
  const config = project.config;
  const papers = await db.asServiceRole.entities.Paper.filter({ project_ids: project.id, rank: { $gt: 0 } }, "rank", 120);
  const ordered = papers.sort((a, b) => (a.rank || 0) - (b.rank || 0));
  const total = project.extraction_total || Math.min(config.budget.deep, ordered.length);
  const cursor = project.cursor || 0;
  const batch = ordered.slice(cursor, cursor + config.budget.batch);

  if (!batch.length) {
    const stages = baseStages(doneThrough("extract"));
    await db.asServiceRole.entities.ResearchProject.update(project.id, {
      stages, stage: "analyze", progress: progressOf(stages), cursor: total,
    });
    return;
  }

  const cache = await loadCachedExtractions(base44, batch.map((p) => p.dedup_key));
  const cached = batch.filter((p) => cache.has(p.dedup_key));
  const remaining = batch.filter((p) => !cache.has(p.dedup_key));
  const withText = remaining.filter((p) => (p.abstract || "").length > 120);
  const withoutText = remaining.filter((p) => (p.abstract || "").length <= 120);
  const rows = cached.map((paper) => buildExperimentRow(project.id, paper, cache.get(paper.dedup_key)));

  if (withText.length) {
    try {
      const result = await invokeLLM(
        base44,
        extractionPrompt(withText.map((paper, index) => ({ index, paper }))),
        EXTRACTION_SCHEMA
      );
      const byIndex = new Map();
      for (const entry of (result && result.papers) || []) {
        const index = num(entry.paper_index);
        if (index !== null) byIndex.set(index, entry);
      }
      withText.forEach((paper, index) => rows.push(buildExperimentRow(project.id, paper, byIndex.get(index))));
      await cacheExtractions(base44, withText, byIndex);
    } catch (error) {
      withText.forEach((paper) => rows.push(buildExperimentRow(project.id, paper, null)));
    }
  }
  for (const paper of withoutText) {
    const row = buildExperimentRow(project.id, paper, null);
    row.source_evidence = "Full-text evidence unavailable.";
    rows.push(row);
  }

  if (rows.length) await db.asServiceRole.entities.Experiment.bulkCreate(rows);

  const newCursor = cursor + batch.length;
  const finished = newCursor >= total || newCursor >= ordered.length;
  const stages = finished ? baseStages(doneThrough("extract")) : baseStages(doneThrough("dedup"));
  await db.asServiceRole.entities.ResearchProject.update(project.id, {
    cursor: newCursor,
    experiments_count: newCursor,
    stages,
    stage: finished ? "analyze" : "extract",
    progress: finished ? progressOf(stages) : progressOf(stages, newCursor / Math.max(1, total)),
  });
}

async function runAnalyzeStage(base44, project) {
  const config = project.config;
  const experiments = await db.asServiceRole.entities.Experiment.filter({ project_id: project.id }, "created_date", 300);
  const papers = (await db.asServiceRole.entities.Paper.filter({ project_ids: project.id, rank: { $gt: 0 } }, "rank", 120))
    .sort((a, b) => (a.rank || 0) - (b.rank || 0));

  const paperById = new Map(papers.map((p) => [p.id, p]));
  const experimentByPaper = new Map(experiments.map((e) => [e.paper_id, e]));
  const paperList = papers.map((p, index) => `[${index}] ${p.title} (${p.year || "n.d."}, ${p.venue || "venue n/a"})${p.open_access ? " [open access]" : ""}`);
  const withData = experiments.filter((e) => e.data_reported);
  const lines = withData.slice(0, 45).map((e, index) => compactExperimentLine(e, index));

  const rows = [];
  const paperIdLists = [];
  const labels = [];
  const confidences = [];
  const warnings = Array.isArray(project.warnings) ? [...project.warnings] : [];

  const push = (row, paperIds, label, confidence) => {
    rows.push(row);
    paperIdLists.push(paperIds);
    labels.push(label);
    confidences.push(confidence);
  };

  let analysis = null;
  try {
    analysis = await invokeLLM(base44, analysisPrompt(config, lines, paperList), ANALYSIS_SCHEMA);
  } catch (error) {
    analysis = null;
    warnings.push("Language-model analysis of the extracted table was unavailable for this run; the executive summary is reported from the structured records only.");
  }

  const idsForIndexes = (indexes) => unique((indexes || []).map((index) => {
    const n = num(index);
    return n !== null && papers[n] ? papers[n].id : null;
  }));

  if (analysis && Array.isArray(analysis.findings) && analysis.findings.length) {
    analysis.findings.slice(0, 6).forEach((finding, index) => {
      const confidence = ["high", "medium", "low"].includes(finding.confidence) ? finding.confidence : "medium";
      push({
        project_id: project.id,
        kind: "finding",
        title: "",
        statement: String(finding.statement || "").slice(0, 400),
        label: "INFERENCE",
        confidence,
        category: "executive_summary",
        details: { insufficient: false },
        order: index,
        evidence_ids: [],
        source_count: 0,
      }, idsForIndexes(finding.evidence_paper_indexes), "INFERENCE", confidence);
    });
    for (const topic of (analysis.insufficient || []).slice(0, 3)) {
      const text = String(topic);
      const statement = text.startsWith("Insufficient") ? text : `Insufficient evidence to conclude: ${text}`;
      push({
        project_id: project.id,
        kind: "finding",
        title: "",
        statement: statement.slice(0, 400),
        label: "INFERENCE",
        confidence: "low",
        category: "insufficient",
        details: { insufficient: true },
        order: 90 + rows.length,
        evidence_ids: [],
        source_count: 0,
      }, papers.slice(0, 3).map((p) => p.id), "INFERENCE", "low");
    }
    (analysis.contradictions || []).slice(0, 5).forEach((contradiction, index) => {
      const confidence = ["high", "medium", "low"].includes(contradiction.confidence) ? contradiction.confidence : "medium";
      push({
        project_id: project.id,
        kind: "contradiction",
        title: `Conflicting reports #${index + 1}`,
        statement: String(contradiction.statement || "").slice(0, 400),
        label: "INFERENCE",
        confidence,
        category: "contradiction",
        details: {},
        order: index,
        evidence_ids: [],
        source_count: 0,
      }, idsForIndexes(contradiction.evidence_paper_indexes), "INFERENCE", confidence);
    });
  } else if (withData.length) {
    // Deterministic factual summary: counts and medians of explicitly reported values only.
    const keys = [
      ["initial_coulombic_efficiency", "initial Coulombic efficiency (%)"],
      ["specific_capacity", "specific capacity (mAh/g)"],
      ["cycle_retention", "capacity retention (%)"],
      ["synthesis_temperature", "carbonisation temperature (°C)"],
    ];
    keys.forEach(([key, label], index) => {
      const values = withData.map((e) => num(e[key])).filter((value) => value !== null);
      if (values.length < 3) return;
      const confidence = values.length >= 8 ? "medium" : "low";
      push({
        project_id: project.id,
        kind: "finding",
        title: "",
        statement: `${values.length} of ${papers.length} analysed papers explicitly report ${label}. Reported median ${round(median(values))}, range ${round(Math.min(...values))}–${round(Math.max(...values))}.`,
        label: "FACT",
        confidence,
        category: "executive_summary",
        details: { insufficient: false },
        order: index,
        evidence_ids: [],
        source_count: 0,
      }, unique(withData.filter((e) => num(e[key]) !== null).map((e) => e.paper_id)), "FACT", confidence);
    });
  }

  buildTrends(withData, config.language).forEach((trend, index) => {
    push({
      project_id: project.id,
      kind: "trend",
      title: trend.title,
      statement: trend.statement,
      label: "INFERENCE",
      confidence: trend.confidence,
      category: "trend",
      details: trend.details,
      order: index,
      evidence_ids: [],
      source_count: 0,
    }, trend.paper_ids, "INFERENCE", trend.confidence);
  });

  const created = await persistInsights(base44, project.id, rows, paperIdLists, labels, confidences, paperById, experimentByPaper);

  const stages = baseStages(doneThrough("analyze"));
  await db.asServiceRole.entities.ResearchProject.update(project.id, {
    findings_count: created.filter((insight) => insight.kind === "finding").length,
    trends_count: created.filter((insight) => insight.kind === "trend").length,
    contradictions_count: created.filter((insight) => insight.kind === "contradiction").length,
    stages,
    stage: "gaps",
    progress: progressOf(stages),
    warnings,
  });
}

async function runGapsStage(base44, project) {
  const config = project.config;
  const experiments = await db.asServiceRole.entities.Experiment.filter({ project_id: project.id }, "created_date", 300);
  const papers = (await db.asServiceRole.entities.Paper.filter({ project_ids: project.id, rank: { $gt: 0 } }, "rank", 120))
    .sort((a, b) => (a.rank || 0) - (b.rank || 0));
  const findings = await db.asServiceRole.entities.ResearchInsight.filter({ project_id: project.id, kind: "finding" }, "order", 10);

  const paperById = new Map(papers.map((p) => [p.id, p]));
  const experimentByPaper = new Map(experiments.map((e) => [e.paper_id, e]));
  const withData = experiments.filter((e) => e.data_reported).slice(0, 45);
  const lines = withData.map((e, index) => compactExperimentLine(e, index));
  const paperList = papers.slice(0, 60).map((p, index) => `[${index}] ${p.title} (${p.year || "n.d."})`);

  const warnings = Array.isArray(project.warnings) ? [...project.warnings] : [];
  let result = null;
  try {
    result = await invokeLLM(base44, gapPrompt(config, lines, paperList, findings.map((f) => f.statement)), GAP_SCHEMA);
  } catch (error) {
    result = null;
    warnings.push("Research-gap detection was unavailable for this run.");
  }

  const rows = [];
  const paperIdLists = [];
  const labels = [];
  const confidences = [];
  ((result && result.gaps) || []).slice(0, 5).forEach((gap, index) => {
    const confidence = ["high", "medium", "low"].includes(gap.confidence) ? gap.confidence : "medium";
    rows.push({
      project_id: project.id,
      kind: "gap",
      title: String(gap.title || `Gap #${index + 1}`).slice(0, 160),
      statement: String(gap.statement || "").slice(0, 400),
      label: "INFERENCE",
      confidence,
      category: String(gap.category || "insufficient_comparisons"),
      details: {},
      order: index,
      evidence_ids: [],
      source_count: 0,
    });
    paperIdLists.push(unique((gap.evidence_paper_indexes || []).map((index) => {
      const n = num(index);
      return n !== null && papers[n] ? papers[n].id : null;
    })));
    labels.push("INFERENCE");
    confidences.push(confidence);
  });

  if (rows.length) await persistInsights(base44, project.id, rows, paperIdLists, labels, confidences, paperById, experimentByPaper);

  const stages = baseStages(doneThrough("gaps"));
  await db.asServiceRole.entities.ResearchProject.update(project.id, {
    gaps_count: rows.length,
    stages,
    stage: "hypotheses",
    progress: progressOf(stages),
    warnings,
  });
}

async function runHypothesesStage(base44, project) {
  const config = project.config;
  const experiments = await db.asServiceRole.entities.Experiment.filter({ project_id: project.id }, "created_date", 300);
  const insights = await db.asServiceRole.entities.ResearchInsight.filter({ project_id: project.id }, "order", 60);
  const papers = await db.asServiceRole.entities.Paper.filter({ project_ids: project.id, rank: { $gt: 0 } }, "rank", 120);

  const paperById = new Map(papers.map((p) => [p.id, p]));
  const experimentByPaper = new Map(experiments.map((e) => [e.paper_id, e]));
  const withData = experiments.filter((e) => e.data_reported).slice(0, 40);
  const lines = withData.map((e, index) => compactExperimentLine(e, index));
  const findings = insights.filter((i) => i.kind === "finding").map((i) => i.statement).slice(0, 8);
  const gaps = insights.filter((i) => i.kind === "gap").map((i) => i.statement).slice(0, 6);

  const warnings = Array.isArray(project.warnings) ? [...project.warnings] : [];
  let result = null;
  try {
    result = await invokeLLM(base44, opportunityPrompt(config, lines, findings, gaps), OPPORTUNITY_SCHEMA);
  } catch (error) {
    result = null;
    warnings.push("Research-opportunity generation was unavailable for this run.");
  }

  const rows = [];
  const paperIdLists = [];
  const labels = [];
  const confidences = [];
  const supportingPapers = unique(withData.map((e) => e.paper_id)).slice(0, 6);
  ((result && result.opportunities) || []).slice(0, 5).forEach((item, index) => {
    const confidence = ["high", "medium", "low"].includes(item.confidence) ? item.confidence : "medium";
    rows.push({
      project_id: project.id,
      kind: "opportunity",
      title: String(item.title || `Opportunity #${index + 1}`).slice(0, 180),
      statement: String(item.why_it_matters || "").slice(0, 320),
      label: "HYPOTHESIS",
      confidence,
      category: "opportunity",
      details: {
        why_it_matters: String(item.why_it_matters || "").slice(0, 320),
        existing_evidence: String(item.existing_evidence || "").slice(0, 320),
        what_is_unknown: String(item.what_is_unknown || "").slice(0, 320),
        suggested_experiment: String(item.suggested_experiment || "").slice(0, 320),
      },
      order: index,
      evidence_ids: [],
      source_count: 0,
    });
    paperIdLists.push(supportingPapers);
    labels.push("HYPOTHESIS");
    confidences.push(confidence);
  });

  const created = rows.length
    ? await persistInsights(base44, project.id, rows, paperIdLists, labels, confidences, paperById, experimentByPaper)
    : [];

  const papersAnalyzed = project.papers_selected || 0;
  await db.asServiceRole.entities.ResearchProject.update(project.id, {
    status: "complete",
    stage: "hypotheses",
    stage_display: "Complete",
    stages: STAGE_DEFS.map((s) => ({ key: s.key, label: s.label, status: "done" })),
    progress: 100,
    opportunities_count: created.length,
    papers_analyzed: papersAnalyzed,
    completed_at: new Date().toISOString(),
    warnings,
    notes: papersAnalyzed
      ? ""
      : "No sufficiently relevant literature was found for this configuration. Try broadening the material, date range, or research scope.",
  });
}

/* ------------------------------------------------------------------- actions */

/** Members may start one run a day; administrators are not limited. */
const MEMBER_INTERVAL_MS = 24 * 60 * 60 * 1000;

async function handleStart(base44, rawConfig, rawOwnerName) {
  const config = normalizeConfig(rawConfig);
  const chinese = config.language === "zh";

  let user = null;
  try {
    user = await db.auth.me();
  } catch (error) {
    user = null;
  }
  // Refusals are reported with the app's own shape (200 + accepted:false) so the
  // review screen can show the reason instead of a generic request failure.
  // A signed-in app user always carries an email; a credential-less or
  // fallback principal does not, so this cannot be satisfied without signing in.
  if (!user || !user.id || !user.email) {
    return Response.json({
      accepted: false,
      sign_in_required: true,
      message: chinese ? "请先登录，再开始一次研究。" : "Sign in to start a research run.",
    });
  }

  if (!config.question) {
    return Response.json({ accepted: false, message: "Please enter a research question." });
  }

  // Every run is attributed to its author, so a display name is required before
  // the search starts. The client sends the name it collected; the account's own
  // name is the fallback.
  const requestedName = typeof rawOwnerName === "string" ? rawOwnerName.trim().slice(0, 80) : "";
  const ownerName = requestedName || (typeof user.full_name === "string" ? user.full_name.trim().slice(0, 80) : "");
  if (!ownerName) {
    return Response.json({
      accepted: false,
      name_required: true,
      message: chinese ? "请先填写姓名，再开始一次研究。" : "Add your name before starting a research run.",
    });
  }

  if (!scopeGuard(config).accepted) {
    return Response.json({ accepted: false, rejected: true, message: REJECT_MESSAGE });
  }

  if (user.role !== "admin") {
    // One free run per UTC day; any further run spends a granted bonus credit.
    const now = new Date();
    const dayStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())).toISOString();
    const todayRuns = await db.asServiceRole.entities.ResearchProject.filter(
      { owner_id: user.id, created_date: { $gte: dayStart } },
      "-created_date",
      500
    );
    if (todayRuns.length >= 1) {
      const me = await db.asServiceRole.entities.User.filter({ id: user.id }, "-created_date", 1);
      const bonus = (me[0] && Number(me[0].bonus_credits)) || 0;
      if (bonus > 0) {
        await db.asServiceRole.entities.User.update(user.id, { bonus_credits: bonus - 1 });
      } else {
        const nextReset = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1)).toISOString();
        return Response.json({
          accepted: false,
          rate_limited: true,
          retry_at: nextReset,
          message: chinese
            ? "今日的免费研究次数已用完。可在「额度」页面申请更多，或于 00:00 UTC 重置后继续。"
            : "You've used today's free research run. Request more from the Usage page, or wait until 00:00 UTC for the next free run.",
        });
      }
    }
  }

  const stages = baseStages(doneThrough("scope"));
  const project = await db.asServiceRole.entities.ResearchProject.create({
    title: config.question.slice(0, 140),
    status: "running",
    stage: "queries",
    stage_display: "Search strategy generated",
    progress: progressOf(stages),
    stages,
    config,
    depth: config.depth,
    owner_id: user.id,
    owner_email: user.email || "",
    owner_name: ownerName,
    queries: [],
    papers_found: 0,
    papers_selected: 0,
    papers_analyzed: 0,
    cursor: 0,
    extraction_total: 0,
    experiments_count: 0,
    findings_count: 0,
    trends_count: 0,
    contradictions_count: 0,
    gaps_count: 0,
    opportunities_count: 0,
    providers_used: [],
    provider_notes: [],
    warnings: [],
    error: "",
    started_at: new Date().toISOString(),
  });

  return Response.json({ accepted: true, project_id: project.id, project });
}

async function loadProject(base44, projectId) {
  const found = await db.asServiceRole.entities.ResearchProject.filter({ id: projectId }, "-created_date", 1);
  return found[0] || null;
}

async function handleStep(base44, projectId) {
  if (!projectId) return Response.json({ error: "project_id is required" }, { status: 400 });
  const project = await loadProject(base44, projectId);
  if (!project) return Response.json({ error: "Research project not found" }, { status: 404 });
  if (project.status === "complete" || project.status === "failed") return Response.json({ project });

  switch (project.stage) {
    case "queries":
      await runQueriesStage(base44, project);
      break;
    case "literature":
      await runLiteratureStage(base44, project);
      break;
    case "dedup":
      await runDedupStage(base44, project);
      break;
    case "extract":
      await runExtractStage(base44, project);
      break;
    case "analyze":
      await runAnalyzeStage(base44, project);
      break;
    case "gaps":
      await runGapsStage(base44, project);
      break;
    case "hypotheses":
      await runHypothesesStage(base44, project);
      break;
    default:
      await db.asServiceRole.entities.ResearchProject.update(project.id, {
        status: "complete", progress: 100, completed_at: new Date().toISOString(),
      });
  }

  const refreshed = await loadProject(base44, projectId);
  return Response.json({ project: refreshed || project });
}

async function handleGet(base44, projectId) {
  if (!projectId) return Response.json({ error: "project_id is required" }, { status: 400 });
  const project = await loadProject(base44, projectId);
  if (!project) return Response.json({ error: "Research project not found" }, { status: 404 });

  const [insights, experiments, evidence, papers] = await Promise.all([
    db.asServiceRole.entities.ResearchInsight.filter({ project_id: projectId }, "order", 200),
    db.asServiceRole.entities.Experiment.filter({ project_id: projectId }, "created_date", 300),
    db.asServiceRole.entities.Evidence.filter({ project_id: projectId }, "created_date", 400),
    db.asServiceRole.entities.Paper.filter({ project_ids: projectId, rank: { $gt: 0 } }, "rank", 150),
  ]);

  // Values recorded before the zero rule was enforced are corrected as they are
  // read (never rewritten in place), and charts from those runs are re-linked to
  // the papers behind them so they can be opened like newly generated ones.
  const cleanExperiments = experiments.map(sanitizeStoredExperiment);
  const language = (project.config && project.config.language) || "en";

  return Response.json({
    project,
    papers,
    experiments: cleanExperiments,
    insights: relinkBarTrends(cleanExperiments, language, insights),
    evidence,
  });
}

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json().catch(() => ({}));
    const action = body.action || "get";

    if (action === "start") return await handleStart(base44, body.config, body.owner_name);
    if (action === "step") return await handleStep(base44, body.project_id);
    if (action === "get") return await handleGet(base44, body.project_id);

    return Response.json({ error: "Unknown action" }, { status: 400 });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}