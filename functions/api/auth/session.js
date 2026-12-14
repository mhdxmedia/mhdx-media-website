import { json, error } from '../../_lib/http.js';
import { verifySession } from '../../_lib/auth.js';
export async function onRequest(context) { const session = await verifySession(context.request, context.env); return session ? json({ user: { username: session.username } }) : error('Not authenticated.', 401); }
