import { timingSafeEqual } from 'node:crypto';
import { STATE_COOKIE, oauthConfig, popupPage, query, readCookie, sendHtml, siteOrigin, stateCookie } from './_lib/oauth.js';

const sameState = (a, b) => {
  const x = Buffer.from(String(a));
  const y = Buffer.from(String(b));
  return x.length > 0 && x.length === y.length && timingSafeEqual(x, y);
};

/** Step 2 of the CMS sign-in: check the state, swap GitHub's code for a token, hand it to the CMS window. */
export default async function handler(req, res) {
  const origin = siteOrigin(req);
  if (!origin) {
    sendHtml(res, 403, popupPage({ origin: null, ok: false, message: 'Content editing only works on kata.aba1.art.' }));
    return;
  }
  const clear = { 'Set-Cookie': stateCookie(origin, '', 0) };
  const fail = (status, message) => sendHtml(res, status, popupPage({ origin, ok: false, message }), clear);

  const cfg = oauthConfig();
  if (!cfg) return fail(503, 'Sign-in is not set up yet. Add GITHUB_OAUTH_ID and GITHUB_OAUTH_SECRET in Vercel, then redeploy.');

  const q = query(req);
  if (q.get('error')) return fail(400, 'GitHub sign-in was cancelled. Close this window and try again.');
  const code = q.get('code');
  if (!code || !sameState(q.get('state'), readCookie(req, STATE_COOKIE))) {
    return fail(400, 'This sign-in link expired or was opened in another browser. Close this window and sign in again.');
  }

  let data;
  try {
    const r = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: { accept: 'application/json', 'content-type': 'application/json' },
      body: JSON.stringify({ client_id: cfg.id, client_secret: cfg.secret, code, redirect_uri: `${origin}/api/callback` }),
      signal: AbortSignal.timeout(10000),
    });
    data = await r.json();
  } catch {
    return fail(502, 'GitHub did not answer. Close this window and try again in a minute.');
  }
  if (!data?.access_token) {
    return fail(400, 'GitHub turned the sign-in down. Close this window and sign in again.');
  }

  sendHtml(res, 200, popupPage({ origin, ok: true, token: data.access_token }), clear);
}
