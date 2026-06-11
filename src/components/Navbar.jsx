import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import './Navbar.css';

export default function Navbar({ ready }) {
  const navRef = useRef(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const lastScroll = useRef(0);

  useEffect(() => {
    if (!ready) return;
    gsap.from(navRef.current, { y: -80, opacity: 0, duration: 1, ease: 'power3.out', delay: 0.5 });
  }, [ready]);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setHidden(y > lastScroll.current && y > 120);
      lastScroll.current = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const links = [
    { href: '#services', label: 'Work' },
    { href: '#team', label: 'Team' },
    { href: '#book', label: 'Book' },
    { href: 'https://www.instagram.com/kata.dimension/', label: 'Instagram', external: true },
  ];

  return (
    <>
      <nav className={`nav ${hidden ? 'nav-hidden' : ''} ${ready ? 'nav-ready' : ''}`} ref={navRef}>
        <a href="#hero" className="nav-logo">
          <img src="/kata_logo.png" alt="Kata Dimension" />
          <span className="nav-wordmark">KATA</span>
        </a>
        <button
          className={`nav-toggle ${menuOpen ? 'open' : ''}`}
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
        >
          <span />
          <span />
        </button>
        <ul className="nav-links">
          {links.map(({ href, label, external }) => (
            <li key={label}>
              <a href={href} target={external ? '_blank' : undefined} rel={external ? 'noreferrer' : undefined}>
                {label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className={`nav-overlay ${menuOpen ? 'open' : ''}`}>
        <ul className="nav-overlay-links">
          {links.map(({ href, label, external }, i) => (
            <li key={label} style={{ transitionDelay: `${i * 0.06}s` }}>
              <a
                href={href}
                target={external ? '_blank' : undefined}
                rel={external ? 'noreferrer' : undefined}
                onClick={() => setMenuOpen(false)}
              >
                {label}
              </a>
            </li>
          ))}
        </ul>
        <div className="nav-overlay-footer">🇷🇼 Kigali — House of Katanites</div>
      </div>
    </>
  );
}
