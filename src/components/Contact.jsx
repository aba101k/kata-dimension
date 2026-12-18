import { useRef, useState } from 'react';
import { BUDGETS, FORM_SERVICES, LINKS, SECTIONS, STUDIO_EMAIL, TIMELINES } from '../data/content';
import './Contact.css';

const EMAIL_RE = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[^\s@<>()[\]\\,;:"]{2,}$/;
const newId = () => (crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`);

function check(p) {
  const e = {};
  if (!p.name.trim()) e.name = 'Enter your name.';
  if (!EMAIL_RE.test(p.email.trim())) e.email = 'Enter an email address we can reply to, like name@example.com.';
  if (p.message.trim().length < 10) e.message = 'Tell us a little more: at least 10 characters.';
  if (p.kind === 'book' && p.services.length === 0) e.services = 'Pick at least one thing you need.';
  return e;
}

const ORDER = ['services', 'name', 'email', 'message'];

/** Scene 10: book a project or say hello. Sends through /api/contact (Resend, SMTP fallback). */
export default function Contact() {
  const formRef = useRef(null);
  const startedAt = useRef(Date.now());
  const submissionId = useRef(newId());
  const [kind, setKind] = useState('book');
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState({ state: 'idle' });

  const isBook = kind === 'book';

  async function submit(e) {
    e.preventDefault();
    const fd = new FormData(formRef.current);
    const payload = {
      kind,
      name: String(fd.get('name') || ''),
      email: String(fd.get('email') || ''),
      company: String(fd.get('company') || ''),
      message: String(fd.get('message') || ''),
      services: isBook ? fd.getAll('services').map(String) : [],
      budget: isBook ? String(fd.get('budget') || '') : '',
      timeline: isBook ? String(fd.get('timeline') || '') : '',
      website: String(fd.get('website') || ''),
      startedAt: startedAt.current,
      submissionId: submissionId.current,
    };

    const found = check(payload);
    setErrors(found);
    if (Object.keys(found).length) {
      const first = ORDER.find((k) => found[k]);
      formRef.current.querySelector(first === 'services' ? 'input[name="services"]' : `[name="${first}"]`)?.focus();
      return;
    }

    setStatus({ state: 'sending' });
    try {
      const r = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await r.json().catch(() => ({}));
      if (r.ok && data.ok) {
        setStatus({ state: 'sent', email: payload.email.trim(), kind });
        return;
      }
      if (r.status === 422 && data.errors) {
        setErrors(data.errors);
        setStatus({ state: 'idle' });
        return;
      }
      setStatus({
        state: 'error',
        message: data.error || `The message didn't send. Try again, or email ${STUDIO_EMAIL} directly.`,
      });
    } catch {
      setStatus({
        state: 'error',
        message: `The message didn't send: check your connection and try again, or email ${STUDIO_EMAIL} directly.`,
      });
    }
  }

  function reset() {
    formRef.current?.reset();
    submissionId.current = newId();
    startedAt.current = Date.now();
    setErrors({});
    setStatus({ state: 'idle' });
  }

  const err = (k) =>
    errors[k] ? (
      <p className="field-error" id={`err-${k}`}>
        {errors[k]}
      </p>
    ) : null;
  const described = (k) => (errors[k] ? `err-${k}` : undefined);

  return (
    <section id="contact" className="scene contact" aria-labelledby="contact-title">
      <div className="wrap contact-grid">
        <div className="contact-intro">
          <h2 id="contact-title" className="contact-title" data-desqueeze="125">
            {isBook ? SECTIONS.contact.bookTitle : SECTIONS.contact.helloTitle}
          </h2>
          <p className="lede">
            {isBook ? SECTIONS.contact.bookIntro : SECTIONS.contact.helloIntro}
          </p>
          <div className="contact-direct">
            <p className="meta">Or write directly</p>
            <a href={LINKS.email}>{STUDIO_EMAIL}</a>
            <a href={LINKS.instagram} target="_blank" rel="noreferrer">
              Instagram {LINKS.instagramHandle}
            </a>
          </div>
        </div>

        <div className="contact-panel">
          {status.state === 'sent' ? (
            <div className="contact-sent" role="status">
              <p className="contact-sent-mark" aria-hidden="true">
                Cut. Print.
              </p>
              <h3>{status.kind === 'book' ? 'Booking request sent' : 'Message sent'}</h3>
              <p>
                We emailed a copy to <strong>{status.email}</strong> with {STUDIO_EMAIL} copied in. Reply to that email any
                time to add details.
              </p>
              <button type="button" className="btn btn--ghost" onClick={reset}>
                Send another
              </button>
            </div>
          ) : (
            <form ref={formRef} className="form" onSubmit={submit} noValidate>
              <fieldset className="mode">
                <legend className="sr-only">What do you want to do?</legend>
                {[
                  ['book', 'Book a project'],
                  ['hello', 'Say hello'],
                ].map(([v, label]) => (
                  <label key={v} className={`mode-opt ${kind === v ? 'is-on' : ''}`}>
                    <input
                      type="radio"
                      name="kind"
                      value={v}
                      checked={kind === v}
                      onChange={() => {
                        setKind(v);
                        setErrors({});
                      }}
                    />
                    {label}
                  </label>
                ))}
              </fieldset>

              {isBook && (
                <fieldset className="field chips" aria-describedby={described('services')}>
                  <legend className="field-label">What do you need?</legend>
                  <div className="chip-row">
                    {FORM_SERVICES.map((s) => (
                      <label key={s} className="chip">
                        <input type="checkbox" name="services" value={s} />
                        <span>{s}</span>
                      </label>
                    ))}
                  </div>
                  {err('services')}
                </fieldset>
              )}

              <div className="field-row">
                <div className="field">
                  <label className="field-label" htmlFor="f-name">
                    Your name
                  </label>
                  <input
                    id="f-name"
                    name="name"
                    autoComplete="name"
                    maxLength={120}
                    aria-invalid={!!errors.name}
                    aria-describedby={described('name')}
                  />
                  {err('name')}
                </div>
                <div className="field">
                  <label className="field-label" htmlFor="f-email">
                    Email
                  </label>
                  <input
                    id="f-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    inputMode="email"
                    maxLength={254}
                    aria-invalid={!!errors.email}
                    aria-describedby={described('email')}
                  />
                  {err('email')}
                </div>
              </div>

              <div className="field">
                <label className="field-label" htmlFor="f-company">
                  Company or brand <span className="optional">optional</span>
                </label>
                <input id="f-company" name="company" autoComplete="organization" maxLength={160} />
              </div>

              {isBook && (
                <div className="field-row">
                  <div className="field">
                    <label className="field-label" htmlFor="f-budget">
                      Budget <span className="optional">optional</span>
                    </label>
                    <select id="f-budget" name="budget" defaultValue="">
                      <option value="">Choose a range</option>
                      {BUDGETS.map((b) => (
                        <option key={b}>{b}</option>
                      ))}
                    </select>
                  </div>
                  <div className="field">
                    <label className="field-label" htmlFor="f-timeline">
                      When do you need it? <span className="optional">optional</span>
                    </label>
                    <select id="f-timeline" name="timeline" defaultValue="">
                      <option value="">Choose a timeframe</option>
                      {TIMELINES.map((t) => (
                        <option key={t}>{t}</option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              <div className="field">
                <label className="field-label" htmlFor="f-message">
                  {isBook ? 'Tell us about the project' : 'Your message'}
                </label>
                <textarea
                  id="f-message"
                  name="message"
                  rows={isBook ? 6 : 5}
                  maxLength={5000}
                  placeholder={isBook ? 'What it is, who it is for, and anything we should see first.' : ''}
                  aria-invalid={!!errors.message}
                  aria-describedby={described('message')}
                />
                {err('message')}
              </div>

              {/* Honeypot: people never see or fill this */}
              <div className="hp" aria-hidden="true">
                <label htmlFor="f-website">Website</label>
                <input id="f-website" name="website" tabIndex={-1} autoComplete="off" />
              </div>

              <div className="form-foot">
                <button className="btn" type="submit" disabled={status.state === 'sending'}>
                  {status.state === 'sending' ? 'Sending…' : isBook ? 'Send booking request' : 'Send message'}
                </button>
                <p className="form-note">
                  We email you a copy, with {STUDIO_EMAIL} copied in. Sending accepts our{' '}
                  <a className="form-note-link" href="/terms" target="_blank" rel="noreferrer">terms</a> and{' '}
                  <a className="form-note-link" href="/terms#privacy" target="_blank" rel="noreferrer">privacy notice</a>.
                </p>
              </div>
              {status.state === 'error' && (
                <p className="form-error" role="alert">
                  {status.message}
                </p>
              )}
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
