import { useEffect, useRef } from 'react';
import { gsap, prefersReducedMotion } from '../lib/motion';
import { SERVICES } from '../data/content';
import ServiceVisual from './ServiceVisual';
import './Services.css';

/** Scene 04: the heading holds while the disciplines run past sideways. */
export default function Services() {
  const sectionRef = useRef(null);
  const trackRef = useRef(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const mm = gsap.matchMedia();
    mm.add('(min-width: 901px)', () => {
      const track = trackRef.current;
      const distance = () => track.scrollWidth - track.clientWidth;
      gsap.to(track, {
        x: () => -distance(),
        ease: 'none',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: () => `+=${distance()}`,
          pin: true,
          scrub: 0.7,
          invalidateOnRefresh: true,
        },
      });
    });
    return () => mm.revert();
  }, []);

  return (
    <section id="work" className="services" ref={sectionRef} aria-labelledby="work-title">
      <div className="svc-head">
        <h2 id="work-title" className="h2" data-desqueeze="112">
          What we make
        </h2>
        <p className="body">
          Ten crafts under one roof, so one team can carry a project from the mark to the film to the world it lives in.
        </p>
      </div>
      <ul className="svc-track" ref={trackRef}>
        {SERVICES.map((s) => (
          <li className="svc-card" key={s.id}>
            <ServiceVisual fx={s.fx} img={s.img} />
            <h3 className="svc-title">{s.title}</h3>
            <p className="svc-line">{s.line}</p>
            <p className="svc-tools meta">{s.tools.join(', ')}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
