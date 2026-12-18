import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { createReadStream, readFileSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';

const DECAP_DIR = resolve('node_modules/decap-cms/dist');
/** Decap CMS ships as a main file plus code-split chunks that load from the same folder. */
const decapFiles = () => readdirSync(DECAP_DIR).filter((f) => f.endsWith('decap-cms.js'));

/** Serve the CMS bundle at /admin in development and copy it into dist/admin for production. */
function decapCms() {
  return {
    name: 'kata-decap-cms',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const path = (req.url || '').split('?')[0];
        if (path === '/admin' || path === '/admin/') {
          res.setHeader('content-type', 'text/html; charset=utf-8');
          createReadStream(resolve('public/admin/index.html')).pipe(res);
          return;
        }
        const m = path.match(/^\/admin\/([\w.-]*decap-cms\.js)$/);
        if (m && decapFiles().includes(m[1])) {
          res.setHeader('content-type', 'text/javascript; charset=utf-8');
          createReadStream(join(DECAP_DIR, m[1])).pipe(res);
          return;
        }
        next();
      });
    },
    generateBundle() {
      for (const f of decapFiles()) {
        this.emitFile({ type: 'asset', fileName: `admin/${f}`, source: readFileSync(join(DECAP_DIR, f)) });
      }
    },
  };
}

/**
 * In development, serve /api/contact from the same file Vercel deploys,
 * so the forms send real mail locally (reads .env.local).
 */
function devApi() {
  return {
    name: 'kata-dev-api',
    configureServer(server) {
      // The CMS sign-in endpoints are plain (req, res) handlers.
      for (const name of ['auth', 'callback']) {
        server.middlewares.use(`/api/${name}`, async (req, res) => {
          req.url = req.originalUrl || req.url;
          try {
            const { default: handler } = await server.ssrLoadModule(`/api/${name}.js`);
            await handler(req, res);
          } catch (e) {
            server.config.logger.error(String(e?.stack || e));
            res.statusCode = 500;
            res.end('Dev API crashed. See the terminal.');
          }
        });
      }
      server.middlewares.use('/api/contact', async (req, res) => {
        let raw = '';
        for await (const chunk of req) raw += chunk;
        try {
          req.body = raw ? JSON.parse(raw) : {};
        } catch {
          req.body = raw;
        }
        res.status = (code) => {
          res.statusCode = code;
          return res;
        };
        res.json = (obj) => {
          res.setHeader('content-type', 'application/json');
          res.end(JSON.stringify(obj));
          return res;
        };
        try {
          const { default: handler } = await server.ssrLoadModule('/api/contact.js');
          await handler(req, res);
        } catch (e) {
          server.config.logger.error(String(e?.stack || e));
          res.status(500).json({ ok: false, error: 'Dev API crashed. See the terminal.' });
        }
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  // Server-side secrets for the dev API only; never exposed to the client bundle.
  const env = loadEnv(mode, process.cwd(), '');
  const keys = ['RESEND_API_KEY', 'MAIL_FROM', 'CONTACT_CC', 'SMTP_HOST', 'SMTP_PORT', 'SMTP_USER', 'SMTP_PASS', 'ALLOWED_ORIGINS'];
  for (const k of [...keys, 'GITHUB_OAUTH_ID', 'GITHUB_OAUTH_SECRET', 'ADMIN_HOSTS']) {
    if (env[k] && !process.env[k]) process.env[k] = env[k];
  }
  return {
    plugins: [react(), devApi(), decapCms()],
    build: {
      target: 'es2020',
      chunkSizeWarningLimit: 900,
      rollupOptions: {
        // Two pages: the studio, and /terms (terms, privacy and cookies).
        input: { main: resolve('index.html'), terms: resolve('terms/index.html') },
        output: { manualChunks: { three: ['three'], gsap: ['gsap', 'lenis'] } },
      },
    },
  };
});
