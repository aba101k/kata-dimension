import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import ScrollReveal from './reactbits/ScrollReveal';
import './Team.css';

gsap.registerPlugin(ScrollTrigger);

const team = [
  { role: 'Art / Design', handle: '@ju_les_95', skill: 'Illustration & Visual Art', href: 'https://www.instagram.com/ju_les_95/' },
  { role: 'Art / Design', handle: '@jx_stana', skill: 'Design & Animation', href: 'https://www.instagram.com/jx_stana/' },
  { role: 'Art / Film', handle: '@muhire_00', skill: 'Art Direction & Cinematics', href: 'https://www.instagram.com/muhire_00/' },
  { role: 'Camera / Film', handle: '@i_migue_.l', skill: 'Cinematography & VFX', href: 'https://www.instagram.com/i_migue_.l/' },
  { role: 'Code / Space', handle: '@aba101k', skill: 'Creative Direction & Tech', href: 'https://www.instagram.com/aba101k/' },
];

export default function Team() {
  const gridRef = useRef(null);

  useEffect(() => {
    const cards = gridRef.current?.querySelectorAll('.t-card');
    if (!cards?.length) return;

    gsap.from(cards, {
      opacity: 0,
      y: 40,
      rotateX: 8,
      stagger: 0.1,
      duration: 0.7,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: gridRef.current,
        start: 'top 85%',
        once: true,
      },
    });
  }, []);

  return (
    <section id="team" data-section="team">
      <div className="section-tag">The Katanites</div>
      <ScrollReveal containerClassName="team-h2-wrap" textClassName="team-h2">
        FIVE BLADES. ONE STUDIO.
      </ScrollReveal>
      <div className="team-grid" ref={gridRef}>
        {team.map(({ role, handle, skill, href }) => (
          <a className="t-card" href={href} target="_blank" rel="noreferrer" key={handle}>
            <div className="t-role">{role}</div>
            <div className="t-handle">{handle}</div>
            <div className="t-skill">{skill}</div>
          </a>
        ))}
      </div>
    </section>
  );
}
