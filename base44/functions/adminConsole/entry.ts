const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';

/* Administrators only: workspace figures for the dashboard, and role assignment. */

const PAGE = 200;
const MAX_PAGES = 40;
const DAY_MS = 24 * 60 * 60 * 1000;

/** Walks an entity in date-ordered pages, so the totals do not depend on a single query limit. */
async function scan(entity, match) {
  let total = 0;
  let matched = 0;
  let cursor = null;
  for (let page = 0; page < MAX_PAGES; page += 1) {
    const query = cursor ? { created_date: { $lt: cursor } } : {};
    const rows = await entity.filter(query, "-created_date", PAGE);
    total += rows.length;
    if (match) matched += rows.filter(match).length;
    if (rows.length < PAGE) break;
    cursor = rows[rows.length - 1].created_date;
  }
  return { total, matched };
}

function dayKey(value) {
  return new Date(value).toISOString().slice(0, 10);
}

/** Runs started per day over the last fortnight, oldest first. */
function activityOf(projects) {
  const now = Date.now();
  const days = [];
  for (let index = 13; index >= 0; index -= 1) {
    const key = dayKey(now - index * DAY_MS);
    days.push({ day: key, short: key.slice(5), count: 0 });
  }
  const byDay = new Map(days.map((entry) => [entry.day, entry]));
  for (const project of projects) {
    if (!project.created_date) continue;
    const entry = byDay.get(dayKey(project.created_date));
    if (entry) entry.count += 1;
  }
  return days;
}

function rosterOf(users) {
  return users.map((person) => ({
    id: person.id,
    full_name: person.full_name || "",
    email: person.email || "",
    role: person.role === 'admin' ? 'admin' : 'user',
  }));
}

async function buildStats(base44) {
  const service = db.asServiceRole.entities;

  const [users, projects] = await Promise.all([
    service.User.list('-created_date', PAGE),
    service.ResearchProject.list('-created_date', 500),
  ]);

  const [papers, records, insights, evidence, cached] = await Promise.all([
    scan(service.Paper, (row) => !!row.is_seed),
    scan(service.Experiment, (row) => !!row.data_reported),
    scan(service.ResearchInsight),
    scan(service.Evidence),
    scan(service.ExtractionCache),
  ]);

  const statusCount = (statuses) => projects.filter((project) => statuses.includes(project.status)).length;

  return {
    users: {
      total: users.length,
      admins: users.filter((person) => person.role === 'admin').length,
      members: users.filter((person) => person.role !== 'admin').length,
    },
    projects: {
      total: projects.length,
      running: statusCount(['running', 'queued']),
      complete: statusCount(['complete']),
      failed: statusCount(['failed']),
    },
    papers: { total: papers.total, seeds: papers.matched },
    records: { total: records.total, reported: records.matched, cached: cached.total },
    insights: { total: insights.total, evidence: evidence.total },
    activity: activityOf(projects),
    roster: rosterOf(users),
    creditRequests: await creditRequestsOf(base44),
  };
}

async function setUserRole(base44, caller, userId, role) {
  if (!userId || (role !== 'admin' && role !== 'user')) {
    return Response.json({ error: 'A user and a role of admin or user are required.' }, { status: 400 });
  }
  // An administrator cannot drop their own role here, which would lock them out of this page.
  if (caller.id === userId) {
    return Response.json({ error: 'Your own role cannot be changed here.' }, { status: 400 });
  }

  const found = await db.asServiceRole.entities.User.filter({ id: userId }, '-created_date', 1);
  if (!found.length) return Response.json({ error: 'User not found' }, { status: 404 });

  const updated = await db.asServiceRole.entities.User.update(userId, { role });
  return Response.json({ updated: true, user: { id: userId, role: (updated && updated.role) || role } });
}

async function creditRequestsOf(base44) {
  const reqs = await db.asServiceRole.entities.CreditRequest.filter({}, "-created_date", 100);
  return reqs.map((r) => ({
    id: r.id, user_id: r.user_id, user_name: r.user_name, user_email: r.user_email,
    amount: r.amount, reason: r.reason, status: r.status, granted_amount: r.granted_amount,
    decided_by_name: r.decided_by_name, decided_at: r.decided_at, created_date: r.created_date,
  }));
}

async function decideCredit(base44, caller, requestId, decision, grantedAmount) {
  if (!requestId) return Response.json({ error: "Request id required" }, { status: 400 });
  const reqs = await db.asServiceRole.entities.CreditRequest.filter({ id: requestId }, "-created_date", 1);
  if (!reqs.length) return Response.json({ error: "Request not found" }, { status: 404 });
  const req = reqs[0];
  if (req.status !== "pending") return Response.json({ error: "Already decided" }, { status: 400 });
  const nowIso = new Date().toISOString();
  const byName = caller.full_name || caller.email || "admin";
  if (decision === "rejected") {
    await db.asServiceRole.entities.CreditRequest.update(requestId, {
      status: "rejected", decided_by: caller.id, decided_by_name: byName, decided_at: nowIso,
    });
    return Response.json({ ok: true, status: "rejected" });
  }
  const grant = Math.max(1, Math.min(50, Math.round(Number(grantedAmount) || Number(req.amount) || 1)));
  const targets = await db.asServiceRole.entities.User.filter({ id: req.user_id }, "-created_date", 1);
  if (!targets.length) return Response.json({ error: "User not found" }, { status: 404 });
  const current = Number(targets[0].bonus_credits) || 0;
  await db.asServiceRole.entities.User.update(req.user_id, { bonus_credits: current + grant });
  await db.asServiceRole.entities.CreditRequest.update(requestId, {
    status: "approved", granted_amount: grant, decided_by: caller.id, decided_by_name: byName, decided_at: nowIso,
  });
  return Response.json({ ok: true, status: "approved", granted: grant });
}

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await db.auth.me();
    if (!user || !user.email || user.role !== 'admin') {
      return Response.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await req.json().catch(() => ({}));
    const action = body.action || 'stats';

    if (action === 'stats') return Response.json(await buildStats(base44));
    if (action === 'setRole') return await setUserRole(base44, user, body.user_id, body.role);
    if (action === 'creditRequests') return Response.json({ requests: await creditRequestsOf(base44) });
    if (action === 'approveCredit') return await decideCredit(base44, user, body.request_id, 'approved', body.granted_amount);
    if (action === 'rejectCredit') return await decideCredit(base44, user, body.request_id, 'rejected');

    return Response.json({ error: 'Unknown action' }, { status: 400 });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}