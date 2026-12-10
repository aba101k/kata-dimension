import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * In development, serve /api/contact from the same file Vercel deploys,
 * so the forms send real mail locally (reads .env.local).
 */
function devApi() {
  return {
    name: 'kata-dev-api',
    configureServer(server) {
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
  for (const k of ['RESEND_API_KEY', 'MAIL_FROM', 'CONTACT_CC', 'SMTP_HOST', 'SMTP_PORT', 'SMTP_USER', 'SMTP_PASS', 'ALLOWED_ORIGINS']) {
    if (env[k] && !process.env[k]) process.env[k] = env[k];
  }
  return {
    plugins: [react(), devApi()],
    build: {
      target: 'es2020',
      chunkSizeWarningLimit: 900,
      rollupOptions: {
        output: { manualChunks: { three: ['three'], gsap: ['gsap', 'lenis'] } },
      },
    },
  };
});
