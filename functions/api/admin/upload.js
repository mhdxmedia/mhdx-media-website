import { json, error, methodNotAllowed } from '../../_lib/http.js';
import { requireAdmin } from '../../_lib/auth.js';

export async function onRequest(context) {
  if (context.request.method !== 'POST') return methodNotAllowed();
  if (!await requireAdmin(context)) return error('Not authenticated.', 401);
  if (!context.env.MEDIA) return error('Media storage is not configured.', 503);
  const form = await context.request.formData();
  const file = form.get('file');
  if (!(file instanceof File)) return error('Choose an image to upload.');
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) return error('Use a JPG, PNG or WebP image.');
  if (file.size > 8 * 1024 * 1024) return error('Image must be smaller than 8 MB.');
  const extension = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }[file.type];
  const key = `articles/${new Date().toISOString().slice(0, 10)}/${crypto.randomUUID()}.${extension}`;
  await context.env.MEDIA.put(key, file.stream(), { httpMetadata: { contentType: file.type, cacheControl: 'public, max-age=31536000, immutable' } });
  return json({ url: `/media/${key}` }, 201);
}
