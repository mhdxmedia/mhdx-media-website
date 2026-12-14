import { json, error, methodNotAllowed, readJson } from '../../../_lib/http.js';
import { requireAdmin } from '../../../_lib/auth.js';
import { normalizeArticle, validateArticle } from '../../../_lib/articles.js';

export async function onRequest(context) {
  if (!await requireAdmin(context)) return error('Not authenticated.', 401);
  if (!context.env.DB) return error('Database is not configured.', 503);
  const id = context.params.id;
  const current = await context.env.DB.prepare('SELECT * FROM articles WHERE id = ?').bind(id).first();
  if (!current) return error('Article not found.', 404);
  try {
    if (context.request.method === 'PUT') {
      const article = normalizeArticle(await readJson(context.request), current);
      const validation = validateArticle(article);
      if (validation) return error(validation);
      await context.env.DB.prepare(`UPDATE articles SET slug=?, title_en=?, title_ar=?, excerpt_en=?, excerpt_ar=?, content_en=?, content_ar=?, category=?, author=?, cover_url=?, status=?, featured=?, published_at=?, updated_at=? WHERE id=?`).bind(article.slug, article.title_en, article.title_ar, article.excerpt_en, article.excerpt_ar, article.content_en, article.content_ar, article.category, article.author, article.cover_url, article.status, article.featured, article.published_at, article.updated_at, id).run();
      return json({ article: { id, ...article } });
    }
    if (context.request.method === 'DELETE') {
      await context.env.DB.prepare('DELETE FROM articles WHERE id = ?').bind(id).run();
      return json({ ok: true });
    }
    return methodNotAllowed();
  } catch (exception) { return error(exception.message?.includes('UNIQUE') ? 'This slug is already in use.' : (exception.message || 'Unable to update article.'), 500); }
}
