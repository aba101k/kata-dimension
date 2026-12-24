import { useEffect } from 'react';
import { LINKS, STUDIO_EMAIL } from '../data/content';
import { brandLine, copyrightYears } from '../legal/a1a-legal.js';
import './Legal.css';

/**
 * /terms: Kata Dimension's part of the A1A Master Agreement (annexes F.2 and
 * F.7), with the privacy notice (#privacy) and the cookie notice (#cookies)
 * on one page. If a promise here changes, change TERMS_VERSION and the
 * annexes with it.
 */
export const TERMS_VERSION = '2026-12-18';

const MASTER = 'https://www.aba1.art/agreements-data-terms';
const PRIVACY = 'privacy@aba1.art';

function A({ href, children }) {
  const outside = /^https?:/.test(href);
  return (
    <a className="legal-link" href={href} target={outside ? '_blank' : undefined} rel={outside ? 'noreferrer noopener' : undefined}>
      {children}
    </a>
  );
}

export default function Legal() {
  // Opening /terms#privacy or /terms#cookies: the page renders after the browser looked for the anchor.
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (id) document.getElementById(id)?.scrollIntoView();
  }, []);

  return (
    <div className="legal-page">
      <header className="legal-bar">
        <a className="legal-home" href="/">
          <img src="/brand/kata-logo-inverse-sm.png" alt="" width="36" height="27" />
          <span>Kata Dimension</span>
        </a>
        <nav className="legal-toc" aria-label="On this page">
          <a href="#terms">Terms</a>
          <a href="#privacy">Privacy</a>
          <a href="#cookies">Cookies</a>
        </nav>
      </header>

      <main className="legal" aria-labelledby="legal-title">
        <p className="legal-meta">Version {TERMS_VERSION}</p>
        <h1 id="legal-title" className="legal-title">
          The Kata Dimension™ terms
        </h1>
        <p className="legal-lede">
          Kata Dimension™ is A1A®, trading as Kata Dimension. These terms add what is particular to the studio to
          the <A href={MASTER}>A1A Master Agreement</A> (annexes F.2 and F.7), which covers every A1A service.
        </p>

        <section id="terms" className="legal-part" aria-labelledby="terms-title">
          <h2 id="terms-title">Working with the studio</h2>

          <h3>Who we are</h3>
          <p>
            Kata Dimension™ (kata.aba1.art) makes brand identity, film, product visuals, motion graphics, 3D animation,
            VFX, characters, games, VR and wordsmithing. It is run by A1A (TIN 156006528), Kigali, Rwanda. Where this
            page and the Master Agreement differ, this page applies to the studio.
          </p>

          <h3>Briefs and bookings</h3>
          <p>
            A booking request or a message is not a contract, and the budget and timeline you pick are a guide. Work
            starts once we agree in writing on the scope, price, schedule and how payment is made: a quote or a
            commission agreement.
          </p>

          <h3>Payment</h3>
          <p>
            Prices are in Rwandan francs unless the quote says otherwise. Invoices are paid by MTN MoMo, Airtel Money or
            card (Visa, Mastercard) through EywanPay on aba1.art, or as the invoice states. A payment counts once the
            provider confirms it to A1A, never on a screenshot alone (Master Agreement, C.6).
          </p>

          <h3>Rights in the work</h3>
          <p>
            What we make for you becomes yours when it is paid for in full; until then it stays with the studio. Unless
            the agreement says otherwise, we may show the finished work in our reel and portfolio, credited to you. You
            confirm you have the right to give us the logos, footage, music and other material you send.
          </p>

          <h3>Changes, cancellations and refunds</h3>
          <p>
            Changes beyond the agreed scope are quoted before we do them. Refunds follow C.7 of the Master Agreement: a
            full refund if we cancel; once work has started, the work done is not refunded; a double charge is refunded
            within 14 working days.
          </p>

          <h3>Wordsmithing</h3>
          <p>
            For naming, scripts and other writing, we keep the commission terms and the record of credit and rights for
            10 years (Master Agreement, F.7), so who owns what can always be shown.
          </p>

          <h3>Katanites and the Hall of Fame</h3>
          <p>
            People shown on the team or in the Hall of Fame appear with their handle, craft and Instagram link because
            they agreed to it. Anyone can ask to be taken off at {STUDIO_EMAIL}.
          </p>
        </section>

        <section id="privacy" className="legal-part" aria-labelledby="privacy-title">
          <h2 id="privacy-title">Your data</h2>
          <p>
            This is the studio's part of the privacy notice. The rest, including your rights and the lawful bases we rely
            on, is Part D of the <A href={MASTER}>Master Agreement</A>, under Rwanda&apos;s Law No 058/2021 on the
            protection of personal data and privacy.
          </p>

          <h3>What we keep</h3>
          <ul>
            <li>
              From the booking form: your name, email, company, what you need, budget, timeline and message. The form
              keeps nothing itself: it emails you a copy and copies in the studio at {STUDIO_EMAIL}, where it stays as
              correspondence.
            </li>
            <li>For a commission: the brief, the files you send, the agreement, invoices and payments.</li>
            <li>
              To stop abuse, the form counts sends per IP address for 10 minutes, in memory only; it is never written
              down.
            </li>
          </ul>

          <h3>Who else sees it</h3>
          <p>
            Our email providers (sending and receiving the form&apos;s email), our hosting provider (the site and the
            form), and EywanPay with its payment providers when you pay. We don&apos;t sell your data
            or use it for advertising.
          </p>

          <h3>How long we keep it</h3>
          <ul>
            <li>Enquiries that don&apos;t become work: 24 months.</li>
            <li>Commission, credit and rights records, invoices and payments: 10 years.</li>
          </ul>

          <h3>Your rights</h3>
          <p>
            To see, correct, export or erase what we hold, or to object, write to{' '}
            <A href={`mailto:${PRIVACY}`}>{PRIVACY}</A>. We answer within 30 days and aim for 7. You may also complain to
            Rwanda&apos;s National Cyber Security Authority.
          </p>
        </section>

        <section id="cookies" className="legal-part" aria-labelledby="cookies-title">
          <h2 id="cookies-title">Cookies and storage</h2>
          <p>
            This site sets no cookies, keeps nothing in your browser, runs no analytics or advertising, and loads its
            fonts from its own server. Links to Instagram and aba1.art take you to sites with their own policies. The
            studio team&apos;s own sign-in, used only by the team to edit the site, is kept in their browser.
          </p>
        </section>

        <p className="legal-stamp">
          A1A · Kigali, Rwanda · <A href={`mailto:${PRIVACY}`}>{PRIVACY}</A>
        </p>
        <a className="btn" href="/">
          Back to the studio
        </a>
      </main>

      <footer className="legal-foot">
        Copyright © {copyrightYears()}{' '}
        <a className="footer-a1a" href={LINKS.a1a} target="_blank" rel="noreferrer noopener">
          A1A®
        </a>
        . All rights reserved. {brandLine('kata')}
      </footer>
    </div>
  );
}
