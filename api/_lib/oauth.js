/**
 * GitHub sign-in for the CMS at /admin (Decap CMS, GitHub backend).
 * /api/auth sends the editor to GitHub; /api/callback swaps the code for a token and hands it to the CMS window.
 * Needs GITHUB_OAUTH_ID and GITHUB_OAUTH_SECRET from a GitHub OAuth App whose callback is https://kata.aba1.art/api/callback.
 */

export const STATE_COOKIE = 'kata_cms_state';

const HOSTS = ['kata.aba1.art'];

/** The site origin the request came to, or null when the host is not one we serve the CMS on. */
export function siteOrigin(req) {
  const raw = String(req.headers['x-forwarded-host'] || req.headers.host || '');
  const host = raw.split(',')[0].trim().toLowerCase();
  const extra = String(process.env.ADMIN_HOSTS || '')
    .split(',')
    .map((h) => h.trim().toLowerCase())
    .filter(Boolean);
  const local = /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host) && process.env.VERCEL !== '1';
  if (local) return `http://${host}`;
  if (HOSTS.includes(host) || extra.includes(host)) return `https://${host}`;
  return null;
}

export function oauthConfig() {
  const id = process.env.GITHUB_OAUTH_ID;
  const secret = process.env.GITHUB_OAUTH_SECRET;
  return id && secret ? { id, secret } : null;
}

export function query(req) {
  return new URL(req.url, 'http://local').searchParams;
}

export function readCookie(req, name) {
  const all = String(req.headers.cookie || '');
  for (const part of all.split(';')) {
    const [k, ...v] = part.trim().split('=');
    if (k === name) return decodeURIComponent(v.join('='));
  }
  return '';
}

export function stateCookie(origin, value, maxAge) {
  const secure = origin.startsWith('https://') ? '; Secure' : '';
  return `${STATE_COOKIE}=${encodeURIComponent(value)}; Path=/api; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure}`;
}

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
/** JSON that is safe inside an inline <script>. */
const scriptJson = (v) => JSON.stringify(v).replace(/</g, '\\u003c').replace(/[\u2028\u2029]/g, '');

/**
 * The page shown in the sign-in popup. It runs Decap's handshake: say "authorizing" to the CMS window,
 * wait for its reply from our own origin, then post the result back to that origin only.
 */
export function popupPage({ origin, ok, token, message }) {
  const payload = ok ? { token, provider: 'github' } : { message };
  const result = `authorization:github:${ok ? 'success' : 'error'}:${JSON.stringify(payload)}`;
  const title = ok ? 'Signed in' : 'Sign-in failed';
  const body = ok ? 'You are signed in. This window closes on its own.' : message;
  const script = origin
    ? `<script>
(function () {
  var origin = ${scriptJson(origin)};
  var result = ${scriptJson(result)};
  if (!window.opener) return;
  window.addEventListener('message', function onMsg(e) {
    if (e.origin !== origin || e.data !== 'authorizing:github') return;
    window.removeEventListener('message', onMsg);
    window.opener.postMessage(result, origin);
  });
  window.opener.postMessage('authorizing:github', origin);
})();
</script>`
    : '';
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>${esc(title)} | Kata Dimension</title>
<style>
  body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: #000; color: #f2f2f0;
         font: 16px/1.5 system-ui, sans-serif; }
  main { max-width: 34rem; padding: 2rem; }
  h1 { margin: 0 0 .5rem; font-size: 1.4rem; }
  p { margin: 0; color: #bdbdbb; }
</style>
</head>
<body>
<main><h1>${esc(title)}</h1><p>${esc(body)}</p></main>
${script}
</body>
</html>`;
}

export function sendHtml(res, status, html, extraHeaders = {}) {
  res.statusCode = status;
  res.setHeader('content-type', 'text/html; charset=utf-8');
  res.setHeader('cache-control', 'no-store');
  res.setHeader('x-robots-tag', 'noindex');
  for (const [k, v] of Object.entries(extraHeaders)) res.setHeader(k, v);
  res.end(html);
}
