import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import AnimatedContent from './reactbits/AnimatedContent';
import FadeContent from './reactbits/FadeContent';
import './Book.css';

gsap.registerPlugin(ScrollTrigger);

const links = [
  {
    href: 'https://www.instagram.com/kata.dimension/',
    icon: '📸',
    label: '@kata.dimension on Instagram',
    external: true,
  },
  { href: 'mailto:callofcodesarmy@gmail.com', icon: '✉️', label: 'callofcodesarmy@gmail.com' },
  { href: 'https://aba1.art', icon: '🌐', label: 'aba1.art — A1A Ecosystem', external: true },
];

export default function Book() {
  const logoRef = useRef(null);

  useEffect(() => {
    if (!logoRef.current) return;

    gsap.to(logoRef.current, {
      y: -18,
      rotation: 3,
      duration: 3.5,
      ease: 'sine.inOut',
      yoyo: true,
      repeat: -1,
    });
  }, []);

  return (
    <section id="book" data-section="book">
      <div>
        <div className="section-tag">Work With Us</div>
        <AnimatedContent distance={70}>
          <h2 className="book-h2">
            BOOK
            <br />
            <span>THE</span>
            <br />
            BLADE.
          </h2>
        </AnimatedContent>
        <FadeContent blur className="book-p-wrap">
          <p className="book-p">
            Brands, directors, creators — if you need visuals that don&apos;t apologize, we&apos;re your studio. Based
            in Kigali. Working everywhere.
          </p>
        </FadeContent>
        <AnimatedContent distance={40} delay={0.2} className="book-links-wrap">
          <div className="book-links">
            {links.map(({ href, icon, label, external }) => (
              <a
                className="b-link"
                href={href}
                key={label}
                target={external ? '_blank' : undefined}
                rel={external ? 'noreferrer' : undefined}
              >
                <span className="b-icon">{icon}</span>
                {label}
              </a>
            ))}
          </div>
        </AnimatedContent>
      </div>
      <div className="book-img">
        <img ref={logoRef} src="/kata_logo.png" alt="Kata" />
        <div className="b-badge">KIGALI 🇷🇼</div>
      </div>
    </section>
  );
}
