/**
 * SoBRA literature provider abstraction.
 * Each provider normalises its response into the same paper shape so the
 * research engine can treat Semantic Scholar, Crossref and OpenAlex
 * interchangeably, continue when one is unavailable, and deduplicate across them.
 */

import { secrets } from "base44:runtime";

export const PROVIDER_IDS = ["semantic_scholar", "crossref", "openalex"];

export const PROVIDER_LABELS = {
  semantic_scholar: "Semantic Scholar",
  crossref: "Crossref",
  openalex: "OpenAlex",
  seed: "Seeded corpus",
};

/**
 * Optional provider credentials, read at call time. Both may be absent: the
 * providers are then queried in their public pool, which is slower and more
 * likely to be rate-limited but still works.
 */
function optionalSecret(name) {
  try {
    return secrets.get(name) || "";
  } catch (error) {
    return "";
  }
}

function contactEmail() {
  return optionalSecret("LITERATURE_CONTACT_EMAIL");
}

/** Semantic Scholar gives a much higher search rate limit to registered keys. */
function semanticScholarKey() {
  return optionalSecret("SEMANTIC_SCHOLAR_API_KEY");
}

function userAgent() {
  const email = contactEmail();
  return `SoBRA/1.0 (sodium-ion battery research assistant${email ? `; mailto:${email}` : ""})`;
}

/** Crossref and OpenAlex put requests from their polite pool first when a contact address is given. */
function mailtoParam() {
  const email = contactEmail();
  return email ? `&mailto=${encodeURIComponent(email)}` : "";
}

export function normalizeDoi(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/^https?:\/\/(dx\.)?doi\.org\//, "")
    .trim();
}

export function normalizeTitle(title) {
  return String(title || "")
    .toLowerCase()
    .replace(/<[^>]*>/g, " ")
    .replace(/[^a-z0-9 ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** DOI is the preferred deduplication key; otherwise normalised title + year + first author. */
export function dedupKey(paper) {
  const doi = normalizeDoi(paper.doi);
  if (doi) return "doi:" + doi;
  const first = String(paper.authors || "").split(",")[0].trim().toLowerCase();
  return "t:" + normalizeTitle(paper.title).slice(0, 90) + "|" + (paper.year || "") + "|" + first;
}

function stripMarkup(text) {
  return String(text || "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();
}

async function fetchJson(url, timeoutMs, init, retryDelayMs) {
  const send = () => fetch(url, {
    ...(init || {}),
    signal: AbortSignal.timeout(timeoutMs || 11000),
    headers: { "User-Agent": userAgent(), Accept: "application/json", ...((init && init.headers) || {}) },
  });
  let res = await send();
  // Rate-limited providers (Semantic Scholar above all) recover after a short backoff.
  if ((res.status === 429 || res.status === 503) && retryDelayMs) {
    await new Promise((resolve) => setTimeout(resolve, retryDelayMs));
    res = await send();
  }
  if (!res.ok) throw new Error("HTTP " + res.status);
  return res.json();
}

function reconstructAbstract(inverted) {
  if (!inverted || typeof inverted !== "object") return "";
  const slots = [];
  for (const [word, positions] of Object.entries(inverted)) {
    for (const p of positions || []) slots[p] = word;
  }
  return slots.filter(Boolean).join(" ");
}

function pickAbstract(candidates) {
  let best = "";
  for (const c of candidates) {
    const cleaned = stripMarkup(c);
    if (cleaned.length > best.length) best = cleaned;
  }
  return best.slice(0, 2200);
}

/* ---------------------------------------------------------------- providers */

async function semanticScholarSearch(query, filters) {
  const fields = "title,abstract,year,authors,venue,citationCount,externalIds,openAccessPdf,url,publicationTypes";
  let url = `https://api.semanticscholar.org/graph/v1/paper/search?query=${encodeURIComponent(query)}&limit=${filters.limit}&fields=${fields}`;
  if (filters.fromYear || filters.toYear) url += `&year=${filters.fromYear || ""}-${filters.toYear || ""}`;
  const key = semanticScholarKey();
  const data = await fetchJson(url, 11000, key ? { headers: { "x-api-key": key } } : undefined, 1600);
  return (data.data || []).map((item) => ({
    doi: normalizeDoi(item.externalIds && item.externalIds.DOI),
    title: stripMarkup(item.title),
    abstract: pickAbstract([item.abstract]),
    year: item.year || null,
    authors: (item.authors || []).slice(0, 6).map((a) => a.name).join(", "),
    venue: item.venue || "",
    citations: item.citationCount || 0,
    open_access: !!(item.openAccessPdf && item.openAccessPdf.url),
    pdf_url: (item.openAccessPdf && item.openAccessPdf.url) || "",
    url: item.url || (item.externalIds && item.externalIds.DOI ? `https://doi.org/${item.externalIds.DOI}` : ""),
    paper_type: (item.publicationTypes || [])[0] || "article",
    provider: "semantic_scholar",
  }));
}

async function crossrefSearch(query, filters) {
  const parts = [];
  if (filters.fromYear) parts.push(`from-pub-date:${filters.fromYear}-01-01`);
  if (filters.toYear) parts.push(`until-pub-date:${filters.toYear}-12-31`);
  const filter = parts.length ? `&filter=${parts.join(",")}` : "";
  const select = "DOI,title,author,issued,container-title,abstract,is-referenced-by-count,URL,type,license";
  const url = `https://api.crossref.org/works?query.bibliographic=${encodeURIComponent(query)}&rows=${filters.limit}${filter}&select=${select}${mailtoParam()}`;
  const data = await fetchJson(url, 11000);
  const items = (data.message && data.message.items) || [];
  return items.map((item) => {
    const authors = (item.author || []).slice(0, 6)
      .map((a) => [a.given, a.family].filter(Boolean).join(" ") || a.name || "")
      .filter(Boolean)
      .join(", ");
    const doi = normalizeDoi(item.DOI);
    return {
      doi,
      title: stripMarkup((item.title || [])[0]),
      abstract: pickAbstract([item.abstract]),
      year: (item.issued && item.issued["date-parts"] && item.issued["date-parts"][0] && item.issued["date-parts"][0][0]) || null,
      authors,
      venue: (item["container-title"] || [])[0] || "",
      citations: item["is-referenced-by-count"] || 0,
      open_access: !!((item.license || []).length),
      pdf_url: "",
      url: item.URL || (doi ? `https://doi.org/${doi}` : ""),
      paper_type: item.type === "review" ? "review" : "article",
      provider: "crossref",
    };
  });
}

async function openAlexSearch(query, filters) {
  const parts = [];
  if (filters.fromYear) parts.push(`from_publication_date:${filters.fromYear}-01-01`);
  if (filters.toYear) parts.push(`to_publication_date:${filters.toYear}-12-31`);
  const filter = parts.length ? `&filter=${parts.join(",")}` : "";
  const url = `https://api.openalex.org/works?search=${encodeURIComponent(query)}&per-page=${filters.limit}${filter}${mailtoParam()}`;
  const data = await fetchJson(url, 12000);
  return (data.results || []).map((w) => {
    const doi = normalizeDoi(w.doi);
    const source = (w.primary_location && w.primary_location.source) || {};
    return {
      doi,
      title: stripMarkup(w.title),
      abstract: pickAbstract([reconstructAbstract(w.abstract_inverted_index)]),
      year: w.publication_year || null,
      authors: (w.authorships || []).slice(0, 6).map((a) => a.author && a.author.display_name).filter(Boolean).join(", "),
      venue: source.display_name || "",
      citations: w.cited_by_count || 0,
      open_access: !!(w.open_access && w.open_access.is_oa),
      pdf_url: (w.open_access && w.open_access.oa_url) || (w.primary_location && w.primary_location.pdf_url) || "",
      url: w.id || (doi ? `https://doi.org/${doi}` : ""),
      paper_type: w.type === "review" ? "review" : "article",
      provider: "openalex",
    };
  });
}

const SEARCHERS = {
  semantic_scholar: semanticScholarSearch,
  crossref: crossrefSearch,
  openalex: openAlexSearch,
};

/** searchPapers(providerId, query, filters) -> normalised paper[] */
export async function searchPapers(providerId, query, filters = {}) {
  const searcher = SEARCHERS[providerId];
  if (!searcher) return [];
  const results = await searcher(query, { limit: filters.limit || 20, fromYear: filters.fromYear, toYear: filters.toYear });
  return results.filter((p) => p.title && p.title.length > 8);
}

/**
 * Batch hydration of missing abstracts for the papers chosen for deep extraction.
 * OpenAlex accepts up to 50 DOIs in one request, keeping round trips minimal.
 */
export async function hydrateByDoi(dois) {
  const clean = Array.from(new Set(dois.map(normalizeDoi).filter(Boolean))).slice(0, 50);
  if (!clean.length) return [];
  const url = `https://api.openalex.org/works?filter=doi:${clean.join("|")}&per-page=${clean.length}${mailtoParam()}`;
  const data = await fetchJson(url, 15000);
  return (data.results || []).map((w) => ({
    doi: normalizeDoi(w.doi),
    abstract: pickAbstract([reconstructAbstract(w.abstract_inverted_index)]),
    open_access: !!(w.open_access && w.open_access.is_oa),
    pdf_url: (w.open_access && w.open_access.oa_url) || "",
    venue: ((w.primary_location && w.primary_location.source) || {}).display_name || "",
    citations: w.cited_by_count || 0,
    year: w.publication_year || null,
  }));
}

/* ------------------------------------------------------------- merge / rank */

export function dedupeAndMerge(lists) {
  const merged = new Map();
  for (const list of lists) {
    for (const paper of list || []) {
      if (!paper.title) continue;
      const key = dedupKey(paper);
      const existing = merged.get(key);
      if (!existing) {
        merged.set(key, { ...paper, dedup_key: key, providers: [paper.provider] });
        continue;
      }
      existing.providers = Array.from(new Set([...(existing.providers || []), paper.provider]));
      if ((paper.abstract || "").length > (existing.abstract || "").length) existing.abstract = paper.abstract;
      if (!existing.doi && paper.doi) existing.doi = paper.doi;
      if (!existing.venue && paper.venue) existing.venue = paper.venue;
      if (!existing.url && paper.url) existing.url = paper.url;
      if (!existing.year && paper.year) existing.year = paper.year;
      if (paper.citations > (existing.citations || 0)) existing.citations = paper.citations;
      if (paper.open_access) {
        existing.open_access = true;
        if (!existing.pdf_url) existing.pdf_url = paper.pdf_url;
      }
    }
  }
  return Array.from(merged.values()).map((p) => ({
    ...p,
    first_author: String(p.authors || "").split(",")[0].trim(),
  }));
}

const STOPWORDS = new Set([
  "what", "which", "how", "does", "do", "the", "and", "for", "with", "that", "this", "are", "from", "into", "over",
  "most", "more", "less", "best", "affect", "affects", "between", "among", "have", "has", "can", "should", "why",
  "when", "where", "their", "there", "these", "those", "than", "then", "also", "such", "use", "used", "using",
  "study", "studies", "research", "paper", "papers", "results", "show", "shows", "performance", "sodium", "battery",
  "batteries", "ion", "ions", "na", "sib", "sibs", "based", "high", "low", "new", "role", "effect", "effects",
]);

export function tokens(text) {
  return String(text || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .split(" ")
    .filter((t) => t.length > 2 && !STOPWORDS.has(t));
}

function overlapCount(haystack, needles) {
  const text = String(haystack || "").toLowerCase();
  let hits = 0;
  for (const n of needles) if (n.length > 2 && text.includes(n)) hits += 1;
  return hits;
}

const SUBTOPIC_TERMS = {
  hard_carbon: ["hard carbon", "hard-carbon"],
  soft_carbon: ["soft carbon"],
  alloy: ["alloy", "tin", "antimony", "bismuth", "phosphorus"],
  titanium: ["titanium", "tio2", "na2ti3o7", "tio"],
  other: [],
  conversion: ["conversion", "metal oxide", "oxide conversion"],
  transition_metal_oxide: ["transition metal oxide", "oxide"],
  electrolyte: ["electrolyte"],
  any: [],
  prussian_blue: ["prussian blue"],
  prussian_white: ["prussian white", "prussian blue"],
  layered_oxide: ["layered oxide", "o3", "p2", "p3"],
  polyanionic: ["polyanion", "phosphate", "sulfate", "nasicon", "nascion", "na3v2"],
  carbonate: ["carbonate", "ec", "pc", "dec"],
  ether: ["ether", "dme", "diglyme", "glyme", "dol"],
  additive: ["additive", "fluoroethylene", "fec"],
  solid_state: ["solid-state", "solid state", "solid electrolyte"],
};

/**
 * Relevance ranking. Uses only metadata the providers already returned
 * (no extra API calls), so ranking happens locally before any deep extraction.
 */
export function rankPapers(papers, config) {
  const budget = config.budget || {};
  const contextTokens = tokens(
    [config.question, SUBTOPIC_TERMS[config.subtopic] ? SUBTOPIC_TERMS[config.subtopic].join(" ") : config.subtopic,
      (config.metrics || []).join(" "), config.research_area_label].join(" ")
  );
  const subtopicTerms = SUBTOPIC_TERMS[config.subtopic] || [];
  const wantsReview = (config.research_types || []).includes("review");
  const wantsExperimental = (config.research_types || []).includes("experimental");

  const scored = papers.map((paper) => {
    let score = 0;
    const titleHits = overlapCount(paper.title, contextTokens);
    const abstractHits = overlapCount(paper.abstract, contextTokens);
    score += Math.min(0.42, titleHits * 0.07);
    score += Math.min(0.2, abstractHits * 0.02);

    if (subtopicTerms.length) {
      const subHit = overlapCount(`${paper.title} ${paper.abstract}`, subtopicTerms);
      score += subHit ? 0.14 : -0.06;
    }
    if ((paper.citations || 0) > 0) score += Math.min(0.13, Math.log10(1 + paper.citations) * 0.045);
    if (paper.abstract && paper.abstract.length > 200) score += 0.05;

    const year = paper.year || 0;
    if (year >= config.publication_years.from && year <= config.publication_years.to) score += 0.06;
    else score -= Math.min(0.2, Math.abs(year - config.publication_years.to) * 0.02);

    if (paper.paper_type === "review") score += wantsReview ? 0.05 : -0.04;
    else if (wantsExperimental) score += 0.03;

    if (paper.open_access) {
      score += config.open_access === "only" ? 0.12 : 0.05;
    } else if (config.open_access === "only") {
      score -= 0.5;
    }
    return { ...paper, relevance: Math.max(0, Math.min(1, Number(score.toFixed(3)))) };
  });

  const sorted = scored.sort((a, b) => b.relevance - a.relevance);
  const withAbstract = sorted.filter((p) => (p.abstract || "").length > 120);
  const ordered = withAbstract.concat(sorted.filter((p) => (p.abstract || "").length <= 120));
  const target = budget.papers || 40;
  const selected = ordered.slice(0, target);
  return { ranked: ordered, selected };
}