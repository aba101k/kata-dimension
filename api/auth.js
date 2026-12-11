import { randomBytes } from 'node:crypto';
import { oauthConfig, popupPage, sendHtml, siteOrigin, stateCookie } from './_lib/oauth.js';

/** Step 1 of the CMS sign-in: send the editor to GitHub with a one-time state value. */
export default function handler(req, res) {
  const origin = siteOrigin(req);
  if (!origin) {
    sendHtml(res, 403, popupPage({ origin: null, ok: false, message: 'Content editing only works on kata.aba1.art.' }));
    return;
  }
  const cfg = oauthConfig();
  if (!cfg) {
    sendHtml(
      res,
      503,
      popupPage({
        origin,
        ok: false,
        message: 'Sign-in is not set up yet. Add GITHUB_OAUTH_ID and GITHUB_OAUTH_SECRET in Vercel, then redeploy.',
      })
    );
    return;
  }

  const state = randomBytes(24).toString('hex');
  const url = new URL('https://github.com/login/oauth/authorize');
  url.searchParams.set('client_id', cfg.id);
  url.searchParams.set('redirect_uri', `${origin}/api/callback`);
  // The repository is public, so the CMS only needs write access to public repositories.
  url.searchParams.set('scope', 'public_repo');
  url.searchParams.set('state', state);
  url.searchParams.set('allow_signup', 'false');

  res.statusCode = 302;
  res.setHeader('Set-Cookie', stateCookie(origin, state, 600));
  res.setHeader('cache-control', 'no-store');
  res.setHeader('Location', url.toString());
  res.end();
}
