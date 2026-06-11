import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import AnimatedContent from './reactbits/AnimatedContent';
import FadeContent from './reactbits/FadeContent';
import './Services.css';

gsap.registerPlugin(ScrollTrigger);

const services = [
  {
    n: '01',
    title: 'Animation Films',
    desc: 'Short films and series built for impact. Brutalist in tone, precise in execution. Concept to final render.',
  },
  {
    n: '02',
    title: 'VFX + CGI',
    desc: 'Visual effects and 3D compositing for film, music videos, and brand content that demands a second look.',
  },
  {
    n: '03',
    title: 'Motion Graphics',
    desc: 'Brand intros, logo animations, social reels, pitch decks brought to life. Motion that speaks before words do.',
  },
];

export default function Services() {
  const gridRef = useRef(null);

  useEffect(() => {
    const cards = gridRef.current?.querySelectorAll('.svc-card');
    if (!cards?.length) return;

    gsap.from(cards, {
      opacity: 0,
      y: 50,
      stagger: 0.15,
      duration: 0.8,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: gridRef.current,
        start: 'top 80%',
        once: true,
      },
    });
  }, []);

  return (
    <section id="services">
      <div className="section-tag">What We Cut</div>
      <div className="svc-head">
        <AnimatedContent distance={60} className="svc-h2-wrap">
          <h2 className="svc-h2">
            OUR
            <br />
            BLADE
            <br />
            SET
          </h2>
        </AnimatedContent>
        <FadeContent blur className="svc-desc-wrap">
          <p className="svc-desc">
            We build visual worlds that hit hard. From brand identity films to full animated IP — every frame is a
            deliberate cut.
          </p>
        </FadeContent>
      </div>
      <div className="svc-grid" ref={gridRef}>
        {services.map(({ n, title, desc }) => (
          <div className="svc-card" key={n}>
            <div className="svc-n">{n}</div>
            <h3>{title}</h3>
            <p>{desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
