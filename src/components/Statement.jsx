import { useEffect, useRef } from 'react';
import { gsap, prefersReducedMotion } from '../lib/motion';
import { STATEMENT } from '../data/content';
import './Statement.css';

/** Scene 03: pinned, revealed one line at a time. */
export default function Statement() {
  const sectionRef = useRef(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      const lines = gsap.utils.toArray('.st-line');
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: `+=${lines.length * 45}%`,
          pin: true,
          scrub: 0.5,
        },
      });
      lines.forEach((line, i) => {
        tl.fromTo(
          line.querySelector('.st-ink'),
          { clipPath: 'inset(0 100% 0 0)' },
          { clipPath: 'inset(0 0% 0 0)', duration: 1 },
          i
        );
      });
      tl.to({}, { duration: 0.6 });
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  return (
    <section id="studio" className="scene statement" ref={sectionRef} aria-labelledby="studio-title">
      <div className="wrap">
        <h2 id="studio-title" className="sr-only">
          The studio
        </h2>
        <p className="st-text">
          {STATEMENT.map((line) => (
            <span className="st-line" key={line}>
              <span className="st-ghost" aria-hidden="true">
                {line}
              </span>
              <span className="st-ink">{line}</span>
            </span>
          ))}
        </p>
        <p className="st-sign meta">Kata Dimension is part of A1A, with Call of Codes and Ambara Art.</p>
      </div>
    </section>
  );
}
