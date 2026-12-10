import { useEffect, useRef, useState } from 'react';
import { NAV, LINKS } from '../data/content';
import { gsap, scrollToTarget, pauseScroll, resumeScroll, prefersReducedMotion } from '../lib/motion';
import './Nav.css';

export default function Nav({ ready }) {
  const ref = useRef(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!ready || prefersReducedMotion()) return;
    gsap.fromTo(ref.current, { yPercent: -120 }, { yPercent: 0, duration: 0.9, ease: 'power4.out', delay: 0.9 });
  }, [ready]);

  useEffect(() => {
    if (!open) return;
    pauseScroll();
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => {
      resumeScroll();
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const go = (e, href) => {
    e.preventDefault();
    setOpen(false);
    scrollToTarget(href);
    history.replaceState(null, '', href);
  };

  return (
    <>
      <header className="nav" ref={ref}>
        <a href="#top" className="nav-mark" onClick={(e) => go(e, '#top')} aria-label="Kata Dimension, back to top">
          <img src="/brand/kata-logo-inverse-sm.png" alt="" width="54" height="40" />
          <span className="nav-word">Kata Dimension</span>
        </a>
        <nav aria-label="Main">
          <ul className="nav-links">
            {NAV.map((l) => (
              <li key={l.href}>
                <a href={l.href} onClick={(e) => go(e, l.href)}>
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <a href="#contact" className="btn nav-cta" onClick={(e) => go(e, '#contact')}>
          Book a project
        </a>
        <button
          className="nav-menu"
          type="button"
          aria-expanded={open}
          aria-controls="nav-sheet"
          onClick={() => setOpen((o) => !o)}
        >
          {open ? 'Close' : 'Menu'}
        </button>
      </header>

      <div id="nav-sheet" className={`nav-sheet ${open ? 'is-open' : ''}`} hidden={!open}>
        <ul>
          {[...NAV, { href: '#contact', label: 'Book a project' }].map((l) => (
            <li key={l.href}>
              <a href={l.href} onClick={(e) => go(e, l.href)}>
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <p className="nav-sheet-foot">
          <a href={LINKS.instagram} target="_blank" rel="noreferrer">
            Instagram
          </a>
          <a href={LINKS.email}>katadimension@gmail.com</a>
        </p>
      </div>
    </>
  );
}
