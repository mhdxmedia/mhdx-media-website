import { json, error, methodNotAllowed } from '../../_lib/http.js';
import { requireAdmin } from '../../_lib/auth.js';

const encoder = new TextEncoder();

async function sha1(value) {
  const digest = await crypto.subtle.digest('SHA-1', encoder.encode(value));
  return [...new Uint8Array(digest)].map(byte => byte.toString(16).padStart(2, '0')).join('');
}

export async function onRequest(context) {
  if (context.request.method !== 'POST') return methodNotAllowed();
  if (!await requireAdmin(context)) return error('Not authenticated.', 401);
  const cloudName = context.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = context.env.CLOUDINARY_API_KEY;
  const apiSecret = context.env.CLOUDINARY_API_SECRET;
  if (!cloudName || !apiKey || !apiSecret) return error('Media storage is not configured.', 503);
  const form = await context.request.formData();
  const file = form.get('file');
  if (!(file instanceof File)) return error('Choose an image to upload.');
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) return error('Use a JPG, PNG or WebP image.');
  if (file.size > 8 * 1024 * 1024) return error('Image must be smaller than 8 MB.');
  const timestamp = Math.floor(Date.now() / 1000);
  const folder = 'mhdx-media/articles';
  const signature = await sha1(`folder=${folder}&timestamp=${timestamp}${apiSecret}`);
  const upload = new FormData();
  upload.append('file', file, file.name);
  upload.append('api_key', apiKey);
  upload.append('timestamp', String(timestamp));
  upload.append('folder', folder);
  upload.append('signature', signature);
  const response = await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`, { method: 'POST', body: upload });
  const result = await response.json().catch(() => ({}));
  if (!response.ok || !result.secure_url) return error(result.error?.message || 'Image upload failed.', 502);
  return json({ url: result.secure_url }, 201);
}
