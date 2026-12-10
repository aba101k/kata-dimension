/**
 * POST /api/contact — the "Book a project" and "Say hello" forms.
 *
 * One email per submission:
 *   To:       the person who wrote in (their copy of what they sent)
 *   Cc:       the studio inbox, katadimension@gmail.com
 *   Reply-To: the studio inbox, so the sender's reply lands with Kata
 * The studio answers with "Reply all" to reach the sender.
 *
 * Sending: Resend first (verified domain kata.aba1.art; free plan is 100 a day
 * and 3,000 a month). On any Resend failure — quota, outage, timeout — the
 * same message goes out over SMTP (Gmail) instead.
 *
 * Environment (never commit values; the repo is public):
 *   RESEND_API_KEY   Resend key
 *   MAIL_FROM        sender on the verified domain, default "KATA DIMENSION <hello@kata.aba1.art>"
 *   CONTACT_CC       studio inbox, default katadimension@gmail.com
 *   SMTP_HOST        default smtp.gmail.com
 *   SMTP_PORT        default 465
 *   SMTP_USER        Gmail address that owns the app password
 *   SMTP_PASS        Gmail app password
 *   ALLOWED_ORIGINS  optional extra origins, comma separated (same-host is always allowed)
 */
import nodemailer from 'nodemailer';

const BRAND = 'KATA DIMENSION';
const STUDIO_INBOX = () => process.env.CONTACT_CC || 'katadimension@gmail.com';
const SITE = 'https://kata.aba1.art';

export const SERVICES = [
  'Brand identity',
  'Film & cinematography',
  'Product visualization',
  'Motion graphics',
  '3D animation',
  '2D illustration',
  'VFX & CGI',
  'Animated film',
  'Character design',
  'Video game',
  'VR & immersive',
];
const BUDGETS = ['Under $1,000', '$1,000 – $5,000', '$5,000 – $15,000', 'Over $15,000', 'Not sure yet'];
const TIMELINES = ['This month', 'In 1–3 months', 'In 3+ months', 'Flexible'];

const MAX = { name: 120, email: 254, company: 160, message: 5000 };
const EMAIL_RE = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[^\s@<>()[\]\\,;:"]{2,}$/;

// Best effort only: a serverless instance keeps this map while it stays warm.
const hits = new Map();
function rateLimited(key) {
  const now = Date.now();
  const recent = (hits.get(key) || []).filter((t) => now - t < 10 * 60 * 1000);
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > 5;
}

const clean = (v, max) => (typeof v === 'string' ? v.replace(/\r\n?/g, '\n').trim().slice(0, max) : '');
const oneLine = (v, max) => clean(v, max).replace(/\s+/g, ' ');
const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

function originAllowed(req) {
  const origin = req.headers.origin;
  if (!origin) return true; // same-origin form posts and server tools
  let host;
  try {
    host = new URL(origin).host;
  } catch {
    return false;
  }
  if (host === req.headers.host || host === req.headers['x-forwarded-host']) return true;
  const extra = (process.env.ALLOWED_ORIGINS || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  return [SITE, ...extra].includes(origin);
}

export function validate(body) {
  const kind = body.kind === 'hello' ? 'hello' : 'book';
  const data = {
    kind,
    name: oneLine(body.name, MAX.name),
    email: oneLine(body.email, MAX.email).toLowerCase(),
    company: oneLine(body.company, MAX.company),
    message: clean(body.message, MAX.message),
    services: Array.isArray(body.services) ? body.services.filter((s) => SERVICES.includes(s)).slice(0, SERVICES.length) : [],
    budget: BUDGETS.includes(body.budget) ? body.budget : '',
    timeline: TIMELINES.includes(body.timeline) ? body.timeline : '',
  };
  const errors = {};
  if (!data.name) errors.name = 'Enter your name.';
  if (!EMAIL_RE.test(data.email)) errors.email = 'Enter an email address we can reply to, like name@example.com.';
  if (data.message.length < 10) errors.message = 'Tell us a little more: at least 10 characters.';
  if (kind === 'book' && data.services.length === 0) errors.services = 'Pick at least one thing you need.';
  return { data, errors };
}

export function compose(d) {
  const first = d.name.split(' ')[0];
  const isBook = d.kind === 'book';
  const subject = isBook
    ? `Kata Dimension: booking request from ${d.name}`
    : `Kata Dimension: message from ${d.name}`;

  const rows = [
    ['Name', d.name],
    ['Email', d.email],
    d.company && ['Company or brand', d.company],
    isBook && ['Services', d.services.join(', ')],
    isBook && d.budget && ['Budget', d.budget],
    isBook && d.timeline && ['Timeline', d.timeline],
  ].filter(Boolean);

  const intro = `Thanks for writing to Kata Dimension. This is a copy of your ${isBook ? 'booking request' : 'message'}. The studio is copied in and will reply from ${STUDIO_INBOX()}.`;

  const text = [
    `Hi ${first},`,
    '',
    intro,
    '',
    ...rows.map(([k, v]) => `${k}: ${v}`),
    '',
    isBook ? 'Project details:' : 'Message:',
    d.message,
    '',
    '—',
    'Kata Dimension, House of Katanites, Kigali',
    `${SITE}  ·  instagram.com/kata.dimension`,
  ].join('\n');

  const rowHtml = rows
    .map(
      ([k, v]) =>
        `<tr><td style="padding:6px 16px 6px 0;color:#8c8c8c;white-space:nowrap;vertical-align:top">${esc(k)}</td><td style="padding:6px 0;color:#f2f2f0">${esc(v)}</td></tr>`
    )
    .join('');

  const html = `<!doctype html><html><body style="margin:0;background:#000;font-family:Arial,Helvetica,sans-serif">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#000"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px">
<tr><td style="padding:0 0 24px"><img src="${SITE}/brand/kata-logo-inverse-sm.png" width="120" alt="Kata Dimension" style="display:block;border:0"></td></tr>
<tr><td style="color:#f2f2f0;font-size:16px;line-height:1.55">
<p style="margin:0 0 12px">Hi ${esc(first)},</p>
<p style="margin:0 0 24px;color:#c8c8c8">${esc(intro)}</p>
<table role="presentation" cellpadding="0" cellspacing="0" style="font-size:14px;line-height:1.5;margin:0 0 24px">${rowHtml}</table>
<p style="margin:0 0 8px;color:#8c8c8c;font-size:14px">${isBook ? 'Project details' : 'Message'}</p>
<div style="white-space:pre-wrap;border-left:2px solid #f2f2f0;padding:4px 0 4px 16px;margin:0 0 32px;color:#f2f2f0">${esc(d.message)}</div>
<p style="margin:0;color:#8c8c8c;font-size:13px;line-height:1.6">Kata Dimension, House of Katanites, Kigali<br>
<a href="${SITE}" style="color:#f2f2f0">kata.aba1.art</a> &nbsp; <a href="https://www.instagram.com/kata.dimension/" style="color:#f2f2f0">@kata.dimension</a></p>
</td></tr></table></td></tr></table></body></html>`;

  return { subject, text, html };
}

async function viaResend(msg, idempotencyKey) {
  if (!process.env.RESEND_API_KEY) return { ok: false, reason: 'resend-not-configured' };
  const headers = {
    authorization: `Bearer ${process.env.RESEND_API_KEY}`,
    'content-type': 'application/json',
  };
  if (idempotencyKey) headers['idempotency-key'] = idempotencyKey;
  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        from: process.env.MAIL_FROM || `${BRAND} <hello@kata.aba1.art>`,
        to: [msg.to],
        cc: [msg.cc],
        reply_to: [msg.replyTo],
        subject: msg.subject,
        text: msg.text,
        html: msg.html,
      }),
      signal: AbortSignal.timeout(7000),
    });
    const data = await r.json().catch(() => ({}));
    if (!r.ok) return { ok: false, reason: `resend-${r.status}: ${data?.name || ''} ${data?.message || ''}`.trim() };
    return { ok: true, id: data.id };
  } catch (e) {
    return { ok: false, reason: e?.name === 'TimeoutError' ? 'resend-timeout' : 'resend-unreachable' };
  }
}

async function viaSmtp(msg) {
  const { SMTP_USER, SMTP_PASS } = process.env;
  if (!SMTP_USER || !SMTP_PASS) return { ok: false, reason: 'smtp-not-configured' };
  const port = Number(process.env.SMTP_PORT || 465);
  const transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port,
    secure: port === 465,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
    connectionTimeout: 8000,
    greetingTimeout: 8000,
    socketTimeout: 12000,
  });
  try {
    const info = await transport.sendMail({
      from: { name: BRAND, address: SMTP_USER },
      to: msg.to,
      cc: msg.cc,
      replyTo: msg.replyTo,
      subject: msg.subject,
      text: msg.text,
      html: msg.html,
    });
    return { ok: true, id: info.messageId };
  } catch (e) {
    return { ok: false, reason: `smtp: ${e?.code || e?.message || 'failed'}` };
  }
}

export default async function handler(req, res) {
  res.setHeader('cache-control', 'no-store');
  if (req.method !== 'POST') {
    res.setHeader('allow', 'POST');
    return res.status(405).json({ ok: false, error: 'Send the form with POST.' });
  }
  if (!originAllowed(req)) return res.status(403).json({ ok: false, error: 'This form only works on kata.aba1.art.' });

  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      body = {};
    }
  }
  body = body && typeof body === 'object' ? body : {};

  // Bots: a filled honeypot or an instant submit gets a quiet "ok" and no email.
  const age = Date.now() - Number(body.startedAt || 0);
  if (body.website || (body.startedAt && age < 2500)) return res.status(200).json({ ok: true });

  const { data, errors } = validate(body);
  if (Object.keys(errors).length) return res.status(422).json({ ok: false, errors });

  const ip = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown').split(',')[0].trim();
  if (rateLimited(ip)) {
    return res.status(429).json({
      ok: false,
      error: `Too many messages from this connection. Wait a few minutes, or email ${STUDIO_INBOX()} directly.`,
    });
  }

  const { subject, text, html } = compose(data);
  const msg = { to: data.email, cc: STUDIO_INBOX(), replyTo: STUDIO_INBOX(), subject, text, html };
  const key = typeof body.submissionId === 'string' ? body.submissionId.slice(0, 64) : undefined;

  const first = await viaResend(msg, key && `kata-${key}`);
  if (first.ok) return res.status(200).json({ ok: true, via: 'resend' });

  console.warn('[contact] Resend failed, trying SMTP:', first.reason);
  const second = await viaSmtp(msg);
  if (second.ok) return res.status(200).json({ ok: true, via: 'smtp' });

  console.error('[contact] SMTP failed too:', second.reason);
  return res.status(502).json({
    ok: false,
    error: `The message didn't send. Try again in a minute, or email ${STUDIO_INBOX()} directly.`,
  });
}
