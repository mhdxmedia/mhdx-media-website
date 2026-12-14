import { json, error, methodNotAllowed, readJson } from '../../_lib/http.js';
import { createSession, sessionCookie, validCredentials } from '../../_lib/auth.js';

export async function onRequest(context) {
  if (context.request.method !== 'POST') return methodNotAllowed();
  if (!context.env.DB || !context.env.ADMIN_PASSWORD || !context.env.SESSION_SECRET) return error('Admin is not configured yet.', 503);
  try {
    const { username = '', password = '' } = await readJson(context.request);
    const ip = context.request.headers.get('CF-Connecting-IP') || 'unknown';
    const cutoff = new Date(Date.now() - 15 * 60 * 1000).toISOString();
    await context.env.DB.prepare('DELETE FROM login_attempts WHERE attempted_at < ?').bind(cutoff).run();
    const attempts = await context.env.DB.prepare('SELECT COUNT(*) AS count FROM login_attempts WHERE ip = ? AND attempted_at >= ?').bind(ip, cutoff).first();
    if ((attempts?.count || 0) >= 5) return error('Too many attempts. Try again in 15 minutes.', 429);
    if (!validCredentials(context.env, String(username), String(password))) {
      await context.env.DB.prepare('INSERT INTO login_attempts (ip, attempted_at) VALUES (?, ?)').bind(ip, new Date().toISOString()).run();
      return error('Invalid username or password.', 401);
    }
    await context.env.DB.prepare('DELETE FROM login_attempts WHERE ip = ?').bind(ip).run();
    const token = await createSession(context.env.ADMIN_USERNAME || 'mhdxmedia', context.env.SESSION_SECRET);
    return json({ user: { username: context.env.ADMIN_USERNAME || 'mhdxmedia' } }, 200, { 'set-cookie': sessionCookie(token) });
  } catch (exception) { return error(exception.message || 'Unable to sign in.', 400); }
}
