import { json, error, methodNotAllowed } from '../_lib/http.js';

export async function onRequest(context) {
  if (context.request.method !== 'GET') return methodNotAllowed();
  if (!context.env.DB) return error('Articles database is not configured.', 503);
  const url = new URL(context.request.url);
  const limit = Math.min(Math.max(Number(url.searchParams.get('limit')) || 12, 1), 50);
  try {
    const { results } = await context.env.DB.prepare(`SELECT id, slug, title_en, title_ar, excerpt_en, excerpt_ar, category, author, cover_url, featured, published_at, updated_at FROM articles WHERE status = 'published' ORDER BY featured DESC, published_at DESC LIMIT ?`).bind(limit).all();
    return json({ articles: results || [] }, 200, { 'cache-control': 'public, max-age=60, s-maxage=300' });
  } catch (exception) { return error(exception.message || 'Unable to load articles.', 500); }
}
