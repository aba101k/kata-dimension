import { useEffect, useRef } from 'react';
import { gsap, prefersReducedMotion } from '../lib/motion';
import { HALL_OF_FAME, SECTIONS } from '../data/content';
import './HallOfFame.css';

/** Scene 10: end credits. Roles on the left of the axis, names on the right; the list rolls up as you scroll. */
export default function HallOfFame() {
  const sectionRef = useRef(null);
  const rollRef = useRef(null);

  useEffect(() => {
    if (prefersReducedMotion()) return undefined;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        rollRef.current,
        { y: 90 },
        {
          y: -50,
          ease: 'none',
          scrollTrigger: { trigger: sectionRef.current, start: 'top bottom', end: 'bottom top', scrub: true },
        }
      );
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  if (!HALL_OF_FAME.length) return null;

  return (
    <section id="hall-of-fame" className="scene hof" ref={sectionRef} aria-labelledby="hof-title">
      <div className="wrap">
        <div className="hof-head">
          <h2 id="hof-title" className="hof-title" data-desqueeze="125">
            {SECTIONS.hallOfFame.title}
          </h2>
          {SECTIONS.hallOfFame.intro && <p className="body hof-intro">{SECTIONS.hallOfFame.intro}</p>}
        </div>
        <ul className="hof-roll" ref={rollRef}>
          {HALL_OF_FAME.map((p) => (
            <li className="hof-credit" key={p.handle}>
              <span className="hof-role">{p.role}</span>
              <a className="hof-name" href={p.href} target="_blank" rel="noreferrer">
                {p.handle}
                <span className="sr-only"> on Instagram</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
