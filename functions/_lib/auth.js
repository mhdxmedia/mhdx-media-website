const encoder = new TextEncoder();

const toBase64Url = bytes => {
  let binary = '';
  bytes.forEach(byte => { binary += String.fromCharCode(byte); });
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
};

const fromBase64Url = value => {
  const normalized = value.replace(/-/g, '+').replace(/_/g, '/');
  const binary = atob(normalized + '='.repeat((4 - normalized.length % 4) % 4));
  return Uint8Array.from(binary, char => char.charCodeAt(0));
};

const safeEqual = (left, right) => {
  const a = encoder.encode(String(left));
  const b = encoder.encode(String(right));
  if (a.length !== b.length) return false;
  let result = 0;
  for (let index = 0; index < a.length; index += 1) result |= a[index] ^ b[index];
  return result === 0;
};

async function sign(value, secret) {
  const key = await crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return toBase64Url(new Uint8Array(await crypto.subtle.sign('HMAC', key, encoder.encode(value))));
}

export async function createSession(username, secret) {
  const payload = toBase64Url(encoder.encode(JSON.stringify({ username, exp: Date.now() + 8 * 60 * 60 * 1000 })));
  return `${payload}.${await sign(payload, secret)}`;
}

export async function verifySession(request, env) {
  if (!env.SESSION_SECRET) return null;
  const cookie = request.headers.get('cookie') || '';
  const token = cookie.split(';').map(item => item.trim()).find(item => item.startsWith('mhdx_session='))?.slice(13);
  if (!token) return null;
  const [payload, signature] = token.split('.');
  if (!payload || !signature || !safeEqual(signature, await sign(payload, env.SESSION_SECRET))) return null;
  try {
    const data = JSON.parse(new TextDecoder().decode(fromBase64Url(payload)));
    return data.exp > Date.now() ? data : null;
  } catch { return null; }
}

export function validCredentials(env, username, password) {
  const expectedUser = env.ADMIN_USERNAME || 'mhdxmedia';
  if (!env.ADMIN_PASSWORD) return false;
  return safeEqual(username, expectedUser) && safeEqual(password, env.ADMIN_PASSWORD);
}

export const sessionCookie = token => `mhdx_session=${token}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=28800`;
export const clearSessionCookie = () => 'mhdx_session=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0';

export async function requireAdmin(context) {
  const session = await verifySession(context.request, context.env);
  return session;
}
