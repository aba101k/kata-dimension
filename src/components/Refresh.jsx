import { useEffect, useRef } from 'react';
import { gsap, prefersReducedMotion } from '../lib/motion';
import { REFRESHES, SECTIONS } from '../data/content';
import './Refresh.css';

const Row = ({ text, className }) => (
  <div className={`rf-row ${className}`} aria-hidden="true">
    {[0, 1, 2, 3].map((i) => (
      <span key={i}>{text}</span>
    ))}
  </div>
);

/** Scene 06: old name out, new name in — two rows running against each other. */
export default function Refresh() {
  const sectionRef = useRef(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray('.rf').forEach((card) => {
        const st = { trigger: card, start: 'top bottom', end: 'bottom top', scrub: 0.6 };
        gsap.fromTo(card.querySelector('.rf-from'), { xPercent: 0 }, { xPercent: -22, ease: 'none', scrollTrigger: st });
        gsap.fromTo(card.querySelector('.rf-to'), { xPercent: -28 }, { xPercent: -6, ease: 'none', scrollTrigger: { ...st } });
        gsap.fromTo(
          card.querySelector('.rf-strike'),
          { scaleX: 0 },
          { scaleX: 1, ease: 'none', scrollTrigger: { trigger: card, start: 'top 75%', end: 'top 35%', scrub: 0.4 } }
        );
      });
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  return (
    <section id="refresh" className="refresh" ref={sectionRef} aria-labelledby="refresh-title">
      <div className="scene refresh-head">
        <div className="wrap">
          <h2 id="refresh-title" className="h2" data-desqueeze="112">
            {SECTIONS.refresh.title}
          </h2>
          {SECTIONS.refresh.intro && <p className="body">{SECTIONS.refresh.intro}</p>}
        </div>
      </div>

      {REFRESHES.map((r) => (
        <article className="rf" key={r.id} aria-labelledby={`rf-${r.id}`}>
          <div className="rf-from-wrap">
            <Row text={r.from} className="rf-from" />
            <span className="rf-strike" aria-hidden="true" />
          </div>
          <Row text={r.to} className="rf-to" />
          <div className="rf-foot">
            <h3 id={`rf-${r.id}`} className="rf-title">
              {r.from === r.to ? `${r.to}, refreshed` : `${r.from} became ${r.to}`}
            </h3>
            {r.line && <p className="body">{r.line}</p>}
            {r.reel && (
              <a className="rf-link" href={r.reel} target="_blank" rel="noreferrer">
                Watch the refresh on Instagram
              </a>
            )}
          </div>
        </article>
      ))}
    </section>
  );
}
