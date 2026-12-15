const escapeAttribute = (value = '') => String(value).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' })[character]);

export function sanitizeArticleHtml(value) {
  const source = String(value || '').trim();
  if (!/<\/?[a-z][\s\S]*>/i.test(source)) return source;
  const stripped = source
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<(script|style|iframe|object|embed|form|input|button)[^>]*>[\s\S]*?<\/\1\s*>/gi, '')
    .replace(/<(script|style|iframe|object|embed|form|input|button)[^>]*\/?\s*>/gi, '');
  const allowed = new Set(['p','br','h2','h3','h4','strong','b','em','i','u','ul','ol','li','blockquote','a','img','hr','font']);
  return stripped.replace(/<(\/?)\s*([a-z0-9]+)([^>]*)>/gi, (match, closing, rawTag, attributes) => {
    const tag = rawTag.toLowerCase();
    if (!allowed.has(tag)) return '';
    if (closing) return ['br','img','hr'].includes(tag) ? '' : `</${tag}>`;
    if (tag === 'a') {
      const href = attributes.match(/href\s*=\s*["']([^"']+)["']/i)?.[1] || '';
      if (!/^(https?:\/\/|mailto:|\/)/i.test(href)) return '<a>';
      return `<a href="${escapeAttribute(href)}" target="_blank" rel="noopener noreferrer">`;
    }
    if (tag === 'img') {
      const src = attributes.match(/src\s*=\s*["']([^"']+)["']/i)?.[1] || '';
      const alt = attributes.match(/alt\s*=\s*["']([^"']*)["']/i)?.[1] || '';
      if (!/^(https:\/\/|\/media\/)/i.test(src)) return '';
      return `<img src="${escapeAttribute(src)}" alt="${escapeAttribute(alt)}" loading="lazy">`;
    }
    if (tag === 'font') {
      const size = Math.min(7, Math.max(1, Number(attributes.match(/size\s*=\s*["']?([1-7])/i)?.[1]) || 3));
      return `<font size="${size}">`;
    }
    return `<${tag}>`;
  });
}

export const normalizeArticle = (input, current = {}) => {
  const now = new Date().toISOString();
  const status = input.status === 'published' ? 'published' : 'draft';
  return {
    slug: String(input.slug || '').toLowerCase().trim().replace(/[^a-z0-9-]/g, '').replace(/-+/g, '-').replace(/^-|-$/g, ''),
    title_en: String(input.title_en || '').trim(), title_ar: String(input.title_ar || '').trim(),
    excerpt_en: String(input.excerpt_en || '').trim(), excerpt_ar: String(input.excerpt_ar || '').trim(),
    content_en: sanitizeArticleHtml(input.content_en), content_ar: sanitizeArticleHtml(input.content_ar),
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
