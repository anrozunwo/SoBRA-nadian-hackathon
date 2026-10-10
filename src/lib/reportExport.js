import {
  areaTitle, depthMeta, subtopicLabel, metricLabels, openAccessLabel,
} from "@/lib/researchConfig";

/* Build, download and share a finished research report. The report is the main
   output of a run; it is serialised to Markdown, Word (HTML) and PDF, and shared
   to Twitter/Reddit via a public link. */

function fmtDate(iso) {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleString();
  } catch (error) {
    return "";
  }
}

export function publicReportUrl(id) {
  return `https://sobra.netlify.app/r/${id}`;
}

export function shareTwitter(url, text) {
  window.open(
    `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`,
    "_blank",
    "noopener"
  );
}

export function shareReddit(url, title) {
  window.open(
    `https://www.reddit.com/submit?url=${encodeURIComponent(url)}&title=${encodeURIComponent(title)}`,
    "_blank",
    "noopener"
  );
}

export async function copyPublicLink(url) {
  try {
    await navigator.clipboard.writeText(url);
    return true;
  } catch (error) {
    return false;
  }
}

function downloadBlob(filename, mime, content) {
  const blob = new Blob([content], { type: mime });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

function esc(value) {
  return String(value ?? "").replace(/\|/g, "/").replace(/\n/g, " ").trim();
}

function findingsOf(insights) {
  return (insights || []).filter((i) => i.kind === "finding");
}
function trendsOf(insights) {
  return (insights || []).filter((i) => i.kind === "trend");
}
function contradictionsOf(insights) {
  return (insights || []).filter((i) => i.kind === "contradiction");
}
function gapsOf(insights) {
  return (insights || []).filter((i) => i.kind === "gap");
}
function opportunitiesOf(insights) {
  return (insights || []).filter((i) => i.kind === "opportunity");
}

function reportMeta(data, ctx) {
  const { t, c } = ctx;
  const project = data.project || {};
  const config = project.config || {};
  const depth = depthMeta(project.depth || config.depth, t);
  return [
    `${t("review.area")}: ${areaTitle(config.research_area, c)} — ${subtopicLabel(config.research_area, config.subtopic, c)}`,
    `${t("results.depth")}: ${depth.title} (${depth.papers})`,
    `${t("results.metrics")}: ${metricLabels(config.metrics, c).join(", ") || t("common.notSpecified")}`,
    `${t("review.years")}: ${config.publication_years?.from ?? ""}–${config.publication_years?.to ?? ""}`,
    `${t("results.papersAnalysed")}: ${project.papers_analyzed || 0} (${t("results.papersFound", { count: project.papers_found || 0 })})`,
    `${t("review.access")}: ${openAccessLabel(config.open_access, c)}`,
    project.completed_at ? `${t("results.runCompleted", { date: fmtDate(project.completed_at), access: openAccessLabel(config.open_access, c) })}` : "",
  ].filter(Boolean);
}

export function buildReportMarkdown(data, ctx) {
  const { t } = ctx;
  const project = data.project || {};
  const config = project.config || {};
  const papers = data.papers || [];
  const experiments = (data.experiments || []).filter((e) => e.data_reported);
  const insights = data.insights || [];
  const evidence = data.evidence || [];
  const findings = findingsOf(insights);
  const trends = trendsOf(insights);
  const contradictions = contradictionsOf(insights);
  const gaps = gapsOf(insights);
  const opportunities = opportunitiesOf(insights);
  const out = [];

  out.push(`# ${config.question || project.title}`);
  out.push("");
  out.push(`*${publicReportUrl(project.short_id)}*`);
  out.push("");
  for (const line of reportMeta(data, ctx)) out.push(`- ${line}`);
  out.push("");

  out.push(`## ${t("sec.summary.title")}`);
  out.push(t("sec.summary.desc"));
  out.push("");
  if (!findings.length) out.push(`> ${t("summary.empty")}`);
  for (const f of findings) {
    out.push(`- **[${f.label || ""}] ${esc(f.title || "")}** — ${esc(f.statement || "")}${f.confidence ? ` _(${t("label.confidence", { value: f.confidence })})_` : ""}`);
  }
  out.push("");

  out.push(`## ${t("sec.literature.title")}`);
  out.push(`- ${t("lit.papers")}: ${papers.length}`);
  out.push(`- ${t("lit.records")}: ${experiments.length}`);
  out.push("");

  out.push(`## ${t("sec.comparison.title")}`);
  if (!experiments.length) {
    out.push(`> ${t("table.empty")}`);
  } else {
    out.push(
      `| ${t("table.col.material")} | ${t("table.col.synthesisTemperature")} | ${t("table.col.electrolyte")} | ${t("table.col.testTemperature")} | ${t("table.col.capacity")} | ${t("table.col.ice")} | ${t("table.col.retention")} | ${t("table.col.cycles")} | ${t("table.col.source")} |`
    );
    out.push("|---|---|---|---|---|---|---|---|---|");
    for (const e of experiments) {
      out.push(
        `| ${esc(e.material)} | ${esc(e.synthesis_temperature)} | ${esc(e.electrolyte)} | ${esc(e.temperature)} | ${esc(e.specific_capacity)} | ${esc(e.initial_coulombic_efficiency)} | ${esc(e.cycle_retention)} | ${esc(e.cycle_count)} | ${esc(e.paper_title)} |`
      );
    }
  }
  out.push("");

  out.push(`## ${t("sec.trends.title")}`);
  if (!trends.length) out.push(`> ${t("trends.empty")}`);
  for (const tr of trends) out.push(`- **${esc(tr.title || "")}** — ${esc(tr.statement || "")}`);
  out.push("");

  if (contradictions.length) {
    out.push(`## ${t("sec.contradictions.title")}`);
    for (const x of contradictions) out.push(`- **${esc(x.title || "")}** — ${esc(x.statement || "")}`);
    out.push("");
  }

  out.push(`## ${t("sec.gaps.title")}`);
  if (!gaps.length) out.push(`> ${t("gaps.empty")}`);
  for (const g of gaps) out.push(`- **${esc(g.title || "")}** — ${esc(g.statement || "")}`);
  out.push("");

  out.push(`## ${t("sec.opportunities.title")}`);
  out.push(`*${t("opportunities.note")}*`);
  out.push("");
  if (!opportunities.length) out.push(`> ${t("opportunities.empty")}`);
  for (const o of opportunities) out.push(`- **${esc(o.title || "")}** — ${esc(o.statement || "")}`);
  out.push("");

  out.push(`## ${t("sec.evidence.title")}`);
  if (!evidence.length) out.push(`> ${t("evidence.summary", { claims: 0, sources: 0 })}`);
  for (const ev of evidence) {
    out.push(`- ${esc(ev.paper_title || "")} (${ev.year || ""})${ev.doi ? ` · doi:${esc(ev.doi)}` : ""} — ${esc(ev.evidence_text || "")}`);
  }
  out.push("");
  out.push("---");
  out.push(`*${publicReportUrl(project.short_id)}*`);

  return out.join("\n");
}

function htmlEscape(value) {
  return String(value ?? "")
    .replace(/&/g, "&")
    .replace(/</g, "<")
    .replace(/>/g, ">");
}

export function buildReportHtml(data, ctx) {
  const { t } = ctx;
  const project = data.project || {};
  const config = project.config || {};
  const papers = data.papers || [];
  const experiments = (data.experiments || []).filter((e) => e.data_reported);
  const insights = data.insights || [];
  const evidence = data.evidence || [];
  const findings = findingsOf(insights);
  const trends = trendsOf(insights);
  const contradictions = contradictionsOf(insights);
  const gaps = gapsOf(insights);
  const opportunities = opportunitiesOf(insights);
  const url = publicReportUrl(project.short_id);

  const meta = reportMeta(data, ctx).map((line) => `<li>${htmlEscape(line)}</li>`).join("");
  const tableHeader = `<tr><th>${t("table.col.material")}</th><th>${t("table.col.synthesisTemperature")}</th><th>${t("table.col.electrolyte")}</th><th>${t("table.col.testTemperature")}</th><th>${t("table.col.capacity")}</th><th>${t("table.col.ice")}</th><th>${t("table.col.retention")}</th><th>${t("table.col.cycles")}</th><th>${t("table.col.source")}</th></tr>`;
  const tableRows = experiments
    .map(
      (e) =>
        `<tr><td>${htmlEscape(e.material)}</td><td>${htmlEscape(e.synthesis_temperature)}</td><td>${htmlEscape(e.electrolyte)}</td><td>${htmlEscape(e.temperature)}</td><td>${htmlEscape(e.specific_capacity)}</td><td>${htmlEscape(e.initial_coulombic_efficiency)}</td><td>${htmlEscape(e.cycle_retention)}</td><td>${htmlEscape(e.cycle_count)}</td><td>${htmlEscape(e.paper_title)}</td></tr>`
    )
    .join("");

  const listItems = (items) =>
    items.map((i) => `<li><strong>${htmlEscape(i.label ? `[${i.label}] ` : "")}${htmlEscape(i.title || "")}</strong> — ${htmlEscape(i.statement || "")}</li>`).join("");

  const evidenceItems = evidence
    .map((ev) => `<li>${htmlEscape(ev.paper_title || "")} (${ev.year || ""})${ev.doi ? ` · doi:${htmlEscape(ev.doi)}` : ""} — ${htmlEscape(ev.evidence_text || "")}</li>`)
    .join("");

  return `<!doctype html><html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"><title>${htmlEscape(config.question || project.title)}</title><style>
  body{font-family:Georgia,'Times New Roman',serif;color:#1a1a1a;line-height:1.5;margin:48px;}
  h1{font-size:22px;margin:0 0 8px;}h2{font-size:16px;border-bottom:1px solid #ddd;padding-bottom:3px;margin:24px 0 8px;}
  table{border-collapse:collapse;width:100%;font-size:11px;font-family:Arial,sans-serif;margin:8px 0;}
  th,td{border:1px solid #ccc;padding:4px 6px;text-align:left;}th{background:#f4f6f6;}
  ul{margin:6px 0 6px 20px;}li{margin:3px 0;}small{color:#666}
  .meta{font-family:Arial,sans-serif;font-size:12px;color:#444;}
  </style></head><body>
  <h1>${htmlEscape(config.question || project.title)}</h1>
  <p class="meta"><a href="${htmlEscape(url)}">${htmlEscape(url)}</a></p>
  <ul class="meta">${meta}</ul>
  <h2>${t("sec.summary.title")}</h2><p><small>${htmlEscape(t("sec.summary.desc"))}</small></p>
  ${findings.length ? `<ul>${listItems(findings)}</ul>` : `<p><em>${htmlEscape(t("summary.empty"))}</em></p>`}
  <h2>${t("sec.literature.title")}</h2><ul><li>${t("lit.papers")}: ${papers.length}</li><li>${t("lit.records")}: ${experiments.length}</li></ul>
  <h2>${t("sec.comparison.title")}</h2>${experiments.length ? `<table>${tableHeader}${tableRows}</table>` : `<p><em>${htmlEscape(t("table.empty"))}</em></p>`}
  <h2>${t("sec.trends.title")}</h2>${trends.length ? `<ul>${listItems(trends)}</ul>` : `<p><em>${htmlEscape(t("trends.empty"))}</em></p>`}
  ${contradictions.length ? `<h2>${t("sec.contradictions.title")}</h2><ul>${listItems(contradictions)}</ul>` : ""}
  <h2>${t("sec.gaps.title")}</h2>${gaps.length ? `<ul>${listItems(gaps)}</ul>` : `<p><em>${htmlEscape(t("gaps.empty"))}</em></p>`}
  <h2>${t("sec.opportunities.title")}</h2><p><small><em>${htmlEscape(t("opportunities.note"))}</em></small></p>${opportunities.length ? `<ul>${listItems(opportunities)}</ul>` : `<p><em>${htmlEscape(t("opportunities.empty"))}</em></p>`}
  <h2>${t("sec.evidence.title")}</h2>${evidence.length ? `<ul>${evidenceItems}</ul>` : `<p><em>${htmlEscape(t("evidence.summary", { claims: 0, sources: 0 }))}</em></p>`}
  </body></html>`;
}

function safeName(project) {
  const base = (project.title || "sobra-report").slice(0, 60).replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "").toLowerCase();
  return base || "sobra-report";
}

export function exportReportMarkdown(data, ctx) {
  downloadBlob(`${safeName(data.project)}.md`, "text/markdown;charset=utf-8", buildReportMarkdown(data, ctx));
}

export function exportReportDoc(data, ctx) {
  downloadBlob(`${safeName(data.project)}.doc`, "application/msword", buildReportHtml(data, ctx));
}

export function buildReportHtmlPage(data, ctx) {
  const { t } = ctx;
  const project = data.project || {};
  const config = project.config || {};
  const papers = data.papers || [];
  const experiments = (data.experiments || []).filter((e) => e.data_reported);
  const insights = data.insights || [];
  const evidence = data.evidence || [];
  const findings = findingsOf(insights);
  const trends = trendsOf(insights);
  const contradictions = contradictionsOf(insights);
  const gaps = gapsOf(insights);
  const opportunities = opportunitiesOf(insights);
  const url = publicReportUrl(project.short_id);
  const esc = htmlEscape;
  const meta = reportMeta(data, ctx).map((line) => `<li>${esc(line)}</li>`).join("");

  const listItems = (items) =>
    items.length
      ? `<ul class="items">${items
          .map(
            (i) =>
              `<li><span class="tag">${esc(i.label || "")}</span><strong>${esc(i.title || "")}</strong> — ${esc(i.statement || "")}${
                i.confidence ? ` <em class="conf">${esc(t("label.confidence", { value: i.confidence }))}</em>` : ""
              }</li>`
          )
          .join("")}</ul>`
      : `<p class="empty">${esc(t("summary.empty"))}</p>`;

  const table = experiments.length
    ? `<div class="table-wrap"><table><thead><tr><th>${t("table.col.material")}</th><th>${t("table.col.synthesisTemperature")}</th><th>${t("table.col.electrolyte")}</th><th>${t("table.col.testTemperature")}</th><th>${t("table.col.capacity")}</th><th>${t("table.col.ice")}</th><th>${t("table.col.retention")}</th><th>${t("table.col.cycles")}</th><th>${t("table.col.source")}</th></tr></thead><tbody>${experiments
          .map(
            (e) =>
              `<tr><td>${esc(e.material)}</td><td>${esc(e.synthesis_temperature)}</td><td>${esc(e.electrolyte)}</td><td>${esc(e.temperature)}</td><td>${esc(e.specific_capacity)}</td><td>${esc(e.initial_coulombic_efficiency)}</td><td>${esc(e.cycle_retention)}</td><td>${esc(e.cycle_count)}</td><td>${esc(e.paper_title)}</td></tr>`
          )
          .join("")}</tbody></table></div>`
    : `<p class="empty">${esc(t("table.empty"))}</p>`;

  const evidenceItems = evidence.length
    ? `<ul class="items">${evidence
          .map(
            (ev) =>
              `<li><strong>${esc(ev.paper_title || "")}</strong> <span class="muted">(${ev.year || ""})${ev.doi ? ` · doi:${esc(ev.doi)}` : ""}</span> — ${esc(ev.evidence_text || "")}</li>`
          )
          .join("")}</ul>`
    : `<p class="empty">${esc(t("evidence.summary", { claims: 0, sources: 0 }))}</p>`;

  const card = (title, desc, body) =>
    `<section class="card"><h2>${esc(title)}</h2><p class="desc">${esc(desc)}</p>${body}</section>`;

  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(config.question || project.title)}</title>
<style>
:root{--teal:#0f4c47;--teal-soft:#eaf4f3;--ink:#15262b;--muted:#5a6b70;--bg:#f5f9f8;--card:#fff;--border:#d7e6e3}
*{box-sizing:border-box}body{margin:0;font-family:'Inter',-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:var(--ink);background:var(--bg);line-height:1.6}
.wrap{max-width:1080px;margin:0 auto;padding:28px 20px 60px}
header.hero{border-radius:22px;background:linear-gradient(135deg,#0f4c47,#125e5e);color:#fff;padding:30px 32px}
header.hero h1{font-family:Georgia,'Times New Roman',serif;font-size:24px;line-height:1.25;margin:0 0 8px}
header.hero a{color:#bfe9e4;font-size:12.5px}
.cols{display:grid;grid-template-columns:1fr 320px;gap:24px;margin-top:22px;align-items:start}
.main{min-width:0}
.side{position:sticky;top:20px;display:flex;flex-direction:column;gap:16px}
.card{border:1px solid var(--border);border-radius:18px;background:var(--card);padding:20px 22px}
.card h2{font-family:Georgia,serif;font-size:17px;margin:0 0 4px;color:var(--teal)}
.card .desc{font-size:11.5px;color:var(--muted);margin:0 0 12px}
.main .card{margin-top:16px}.main .card:first-child{margin-top:0}
ul.items{list-style:none;padding:0;margin:0}
ul.items li{padding:9px 0;border-top:1px solid var(--border);font-size:13px}
ul.items li:first-child{border-top:0}
.tag{display:inline-block;font-size:10px;font-weight:700;letter-spacing:.04em;color:var(--teal);background:var(--teal-soft);border-radius:6px;padding:1px 7px;margin-right:6px}
.conf,.muted{color:var(--muted);font-style:normal;font-size:11.5px}
.empty{color:var(--muted);font-style:italic;font-size:12.5px}
.meta-list{list-style:none;padding:0;margin:0;font-size:12px;color:var(--muted)}
.meta-list li{padding:5px 0;border-top:1px solid var(--border)}.meta-list li:first-child{border-top:0}
.table-wrap{overflow-x:auto}
table{border-collapse:collapse;width:100%;font-size:11px}
th,td{border:1px solid var(--border);padding:6px 7px;text-align:left}
th{background:var(--teal-soft);color:var(--teal);font-weight:600}
.share{font-size:12px;color:var(--teal)}
footer.foot{margin-top:24px;text-align:center;font-size:11.5px;color:var(--muted)}
footer.foot a{color:var(--teal)}
@media(max-width:820px){.cols{grid-template-columns:1fr}.side{position:static}}
</style></head><body>
<div class="wrap">
<header class="hero">
  <h1>${esc(config.question || project.title)}</h1>
  <a href="${esc(url)}">${esc(url)}</a>
</header>
<div class="cols">
  <div class="main">
    ${card(t("sec.summary.title"), t("sec.summary.desc"), listItems(findings))}
    ${card(t("sec.literature.title"), t("sec.literature.desc"), `<ul class="items"><li><strong>${t("lit.papers")}</strong>: ${papers.length}</li><li><strong>${t("lit.records")}</strong>: ${experiments.length}</li></ul>`)}
    ${card(t("sec.comparison.title"), t("sec.comparison.desc"), table)}
    ${card(t("sec.trends.title"), t("sec.trends.desc"), listItems(trends))}
    ${contradictions.length ? card(t("sec.contradictions.title"), t("sec.contradictions.desc"), listItems(contradictions)) : ""}
    ${card(t("sec.gaps.title"), t("sec.gaps.desc"), listItems(gaps))}
    ${card(t("sec.opportunities.title"), t("sec.opportunities.desc"), `<p class="empty">${esc(t("opportunities.note"))}</p>${listItems(opportunities)}`)}
  </div>
  <aside class="side">
    <section class="card"><h2>${esc(t("results.reportTitle"))}</h2><ul class="meta-list">${meta}</ul></section>
    <section class="card"><h2>${esc(t("sec.evidence.title"))}</h2><p class="desc">${esc(t("sec.evidence.desc"))}</p>${evidenceItems}</section>
    <p class="share"><a href="${esc(url)}">${esc(url)}</a></p>
  </aside>
</div>
<footer class="foot">${esc(t("results.reportTitle"))} · <a href="${esc(url)}">${esc(url)}</a></footer>
</div></body></html>`;
}

export function exportReportHtml(data, ctx) {
  downloadBlob(`${safeName(data.project)}.html`, "text/html;charset=utf-8", buildReportHtmlPage(data, ctx));
}