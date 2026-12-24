import { useEffect, useRef } from 'react';
import { drawAscii } from '../lib/raster';
import { LINKS, STUDIO_EMAIL } from '../data/content';
import { scrollToTarget } from '../lib/motion';
import { A1A_LINKS, brandLine, copyrightYears } from '../legal/a1a-legal.js';
import './Footer.css';

export default function Footer() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const c = canvasRef.current;
    let w = 0;
    const ro = new ResizeObserver(([e]) => {
      const nw = Math.round(e.contentRect.width);
      if (nw && nw !== w) {
        w = nw;
        document.fonts.ready.then(() => drawAscii(c, '/brand/kata-logo-inverse-sm.png', { cell: 9, contain: true }));
      }
    });
    ro.observe(c);
    return () => ro.disconnect();
  }, []);

  return (
    <footer className="footer">
      <div className="clapper-rule" aria-hidden="true" />
      <div className="footer-inner">
        <canvas ref={canvasRef} className="footer-ascii" role="img" aria-label="Kata Dimension logo drawn in ASCII characters" />
        <div className="footer-cols">
          <div>
            <h2 className="footer-h">Studio</h2>
            <p>
              <a href={LINKS.email}>{STUDIO_EMAIL}</a>
            </p>
            <p>
              <a href={LINKS.instagram} target="_blank" rel="noreferrer">
                Instagram {LINKS.instagramHandle}
              </a>
            </p>
            <p className="footer-muted">Kigali, Rwanda</p>
          </div>
          <div>
            <h2 className="footer-h">Part of A1A</h2>
            <p>
              <a href={LINKS.a1a} target="_blank" rel="noreferrer">
                aba1.art
              </a>
            </p>
            <p>
              <a
                href="#top"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToTarget('#top');
                }}
              >
                Back to the first frame
              </a>
            </p>
          </div>
        </div>
      </div>
      {/* The A1A footer lines (src/legal/a1a-legal.js), the same on every A1A site. */}
      <p className="footer-legal">
        Copyright © {copyrightYears()}{' '}
        <a className="footer-a1a" href={LINKS.a1a} target="_blank" rel="noreferrer noopener">
          A1A®
        </a>
        . All rights reserved. {brandLine('kata')}
        <span className="footer-legal-links">
          <a href="/terms">Terms</a>
          <a href="/terms#privacy">Privacy</a>
          <a href="/terms#cookies">Cookies</a>
          <a href="/#contact">Help</a>
          <a href={A1A_LINKS.company} target="_blank" rel="noreferrer noopener">Company</a>
        </span>
      </p>
    </footer>
  );
}
