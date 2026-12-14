import { json, methodNotAllowed } from '../../_lib/http.js';
import { clearSessionCookie } from '../../_lib/auth.js';
export async function onRequest(context) { return context.request.method === 'POST' ? json({ ok: true }, 200, { 'set-cookie': clearSessionCookie() }) : methodNotAllowed(); }
