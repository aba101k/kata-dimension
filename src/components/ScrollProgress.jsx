import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './ScrollProgress.css';

gsap.registerPlugin(ScrollTrigger);

const sections = [
  { id: 'hero', label: '01 — Intro' },
  { id: 'manifesto', label: '02 — Edition' },
  { id: 'work', label: '03 — Work' },
  { id: 'team', label: '04 — Team' },
  { id: 'book', label: '05 — Book' },
];

export default function ScrollProgress() {
  const barRef = useRef(null);
  const [active, setActive] = useState('hero');

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.to(barRef.current, {
        scaleY: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: document.body,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.3,
        },
      });

      sections.forEach(({ id }) => {
        const el = document.querySelector(`[data-section="${id}"]`);
        if (!el) return;

        ScrollTrigger.create({
          trigger: el,
          start: 'top center',
          end: 'bottom center',
          onEnter: () => setActive(id),
          onEnterBack: () => setActive(id),
        });
      });
    });

    return () => ctx.revert();
  }, []);

  return (
    <nav className="scroll-progress" aria-label="Section progress">
      <div className="scroll-progress-track">
        <div className="scroll-progress-bar" ref={barRef} />
      </div>
      <ul className="scroll-progress-list">
        {sections.map(({ id, label }) => (
          <li key={id} className={active === id ? 'active' : ''}>
            <a href={`#${id === 'work' ? 'services' : id}`}>{label}</a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
