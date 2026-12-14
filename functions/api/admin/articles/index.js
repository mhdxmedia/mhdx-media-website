import { json, error, methodNotAllowed, readJson } from '../../../_lib/http.js';
import { requireAdmin } from '../../../_lib/auth.js';
import { normalizeArticle, validateArticle } from '../../../_lib/articles.js';

export async function onRequest(context) {
  if (!await requireAdmin(context)) return error('Not authenticated.', 401);
  if (!context.env.DB) return error('Database is not configured.', 503);
  try {
    if (context.request.method === 'GET') {
      const { results } = await context.env.DB.prepare('SELECT * FROM articles ORDER BY updated_at DESC').all();
      return json({ articles: results || [] });
    }
    if (context.request.method === 'POST') {
      const article = normalizeArticle(await readJson(context.request));
      const validation = validateArticle(article);
      if (validation) return error(validation);
      const id = crypto.randomUUID();
      await context.env.DB.prepare(`INSERT INTO articles (id, slug, title_en, title_ar, excerpt_en, excerpt_ar, content_en, content_ar, category, author, cover_url, status, featured, published_at, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).bind(id, article.slug, article.title_en, article.title_ar, article.excerpt_en, article.excerpt_ar, article.content_en, article.content_ar, article.category, article.author, article.cover_url, article.status, article.featured, article.published_at, article.updated_at, article.updated_at).run();
      return json({ article: { id, ...article } }, 201);
    }
    return methodNotAllowed();
  } catch (exception) { return error(exception.message?.includes('UNIQUE') ? 'This slug is already in use.' : (exception.message || 'Unable to save article.'), 500); }
}
