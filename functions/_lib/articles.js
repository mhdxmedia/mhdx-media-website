export const normalizeArticle = (input, current = {}) => {
  const now = new Date().toISOString();
  const status = input.status === 'published' ? 'published' : 'draft';
  return {
    slug: String(input.slug || '').toLowerCase().trim().replace(/[^a-z0-9-]/g, '').replace(/-+/g, '-').replace(/^-|-$/g, ''),
    title_en: String(input.title_en || '').trim(), title_ar: String(input.title_ar || '').trim(),
    excerpt_en: String(input.excerpt_en || '').trim(), excerpt_ar: String(input.excerpt_ar || '').trim(),
    content_en: String(input.content_en || '').trim(), content_ar: String(input.content_ar || '').trim(),
    category: String(input.category || 'INSIGHTS').trim().slice(0, 50).toUpperCase(),
    author: String(input.author || 'MHDX Media').trim().slice(0, 80),
    cover_url: String(input.cover_url || '').trim(), status, featured: input.featured ? 1 : 0,
    published_at: status === 'published' ? (current.published_at || now) : null,
    updated_at: now
  };
};

export function validateArticle(article) {
  if (!article.slug || article.slug.length > 120) return 'A valid slug is required.';
  if (!article.title_en || article.title_en.length > 140) return 'English title is required.';
  if (!article.content_en) return 'English article content is required.';
  if (article.excerpt_en.length > 280 || article.excerpt_ar.length > 280) return 'Excerpt is too long.';
  if (article.cover_url && !article.cover_url.startsWith('/media/') && !/^https:\/\//i.test(article.cover_url)) return 'Cover image URL is invalid.';
  return null;
}
