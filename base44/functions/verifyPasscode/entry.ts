const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';

/**
 * Public passcode check for the site master lock. The master passcode lives in
 * the Setting entity (key "master_passcode", default "sodium") and is read with
 * the service role, so it is never exposed to the client. Only the boolean
 * result is returned.
 */
export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json().catch(() => ({}));
    const passcode = String((body && body.passcode) || "").trim();
    if (!passcode) return Response.json({ valid: false });

    const found = await db.asServiceRole.entities.Setting.filter(
      { key: "master_passcode" }, "-created_date", 1
    );
    const expected = (found[0] && String(found[0].value || "")) || "sodium";

    return Response.json({ valid: passcode === expected });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}