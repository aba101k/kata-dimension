import { useEffect, useRef } from 'react';
import { gsap, prefersReducedMotion } from '../lib/motion';
import { REFRESHES, SECTIONS } from '../data/content';
import './Refresh.css';

const Row = ({ className, children }) => (
  <div className={`rf-row ${className}`} aria-hidden="true">
    {[0, 1, 2, 3].map((i) => (
      <span className="rf-item" key={i}>
        {children}
      </span>
    ))}
  </div>
);

/** The new look: mark and wordmark side by side. Falls back to the name when no logo is set. */
const Lockup = ({ r }) =>
  r.mark || r.wordmark ? (
    <span className="rf-lockup">
      {r.mark && <img className="rf-mark" src={r.mark} alt="" decoding="async" />}
      {r.wordmark && <img className="rf-wordmark" src={r.wordmark} alt="" decoding="async" />}
    </span>
  ) : (
    r.to
  );

function RefreshItem({ r }) {
  return (
    <article className="rf" aria-labelledby={`rf-${r.id}`}>
      <div className="rf-from-wrap">
        <Row className="rf-from">{r.from}</Row>
        <span className="rf-strike" aria-hidden="true" />
      </div>
      <Row className="rf-to">
        <Lockup r={r} />
      </Row>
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
  );
}

function ProductItem({ p }) {
  return (
    <article className="rf rf--product" aria-labelledby={`rf-${p.id}`}>
      <div className="rfp">
        <figure className="rfp-art">
          <img src={p.image} alt={p.alt} loading="lazy" decoding="async" />
        </figure>
        <div className="rfp-copy">
          <h3 id={`rf-${p.id}`} className="rfp-title">
            {p.name}
          </h3>
          {p.brand && <p className="rfp-brand">For {p.brand}</p>}
          {p.line && <p className="body">{p.line}</p>}
          {p.link && (
            <a className="rf-link" href={p.link} target="_blank" rel="noreferrer">
              See {p.name}
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

/** Scene 06: old name out, new logo in, two rows running against each other; then what the brand made next. */
export default function Refresh() {
  const sectionRef = useRef(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray('.rf:not(.rf--product)').forEach((card) => {
        const st = { trigger: card, start: 'top bottom', end: 'bottom top', scrub: 0.6 };
        gsap.fromTo(card.querySelector('.rf-from'), { xPercent: 0 }, { xPercent: -22, ease: 'none', scrollTrigger: st });
        gsap.fromTo(card.querySelector('.rf-to'), { xPercent: -28 }, { xPercent: -6, ease: 'none', scrollTrigger: { ...st } });
        gsap.fromTo(
          card.querySelector('.rf-strike'),
          { scaleX: 0 },
          { scaleX: 1, ease: 'none', scrollTrigger: { trigger: card, start: 'top 75%', end: 'top 35%', scrub: 0.4 } }
        );
      });
      gsap.utils.toArray('.rf--product').forEach((card) => {
        const st = { trigger: card, start: 'top bottom', end: 'bottom top', scrub: 0.6 };
        gsap.fromTo(card.querySelector('.rfp-art'), { y: 70, rotate: -2.5 }, { y: -50, rotate: 1, ease: 'none', scrollTrigger: st });
        gsap.fromTo(card.querySelector('.rfp-title'), { xPercent: 8 }, { xPercent: 0, ease: 'none', scrollTrigger: { ...st } });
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

      {REFRESHES.map((r) => (r.type === 'product' ? <ProductItem key={r.id} p={r} /> : <RefreshItem key={r.id} r={r} />))}
    </section>
  );
}
