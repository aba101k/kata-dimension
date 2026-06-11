import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './WorkStrip.css';

gsap.registerPlugin(ScrollTrigger);

const works = [
  { id: 'kata-0001', title: 'Animation Films', tag: 'Brutalist IP', desc: 'Short films & series. Concept to final render.' },
  { id: 'kata-0002', title: 'VFX + CGI', tag: 'Composite', desc: 'Visual effects for film, music videos & brand content.' },
  { id: 'kata-0003', title: 'Motion Graphics', tag: 'Brand Cut', desc: 'Intros, reels, pitch decks — motion before words.' },
  { id: 'kata-0004', title: 'Brand Visuals', tag: 'Identity', desc: 'Campaign films & social content that demands a second look.' },
  { id: 'kata-0005', title: 'Full Pipeline', tag: 'End-to-End', desc: 'Direction, animation, VFX, delivery — one blade.' },
];

export default function WorkStrip() {
  const wrapRef = useRef(null);
  const trackRef = useRef(null);
  const headerRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const track = trackRef.current;
      const wrap = wrapRef.current;
      if (!track || !wrap) return;

      gsap.to(track, {
        x: () => -(track.scrollWidth - window.innerWidth + 96),
        ease: 'none',
        scrollTrigger: {
          trigger: wrap,
          start: 'top top',
          end: () => `+=${track.scrollWidth}`,
          pin: true,
          scrub: 1,
          anticipatePin: 1,
        },
      });

      gsap.from(headerRef.current, {
        opacity: 0,
        x: -40,
        scrollTrigger: {
          trigger: wrap,
          start: 'top 80%',
          once: true,
        },
      });
    }, wrapRef);

    return () => ctx.revert();
  }, []);

  return (
    <div className="work-wrap" ref={wrapRef} data-section="work" id="services">
      <div className="work-header" ref={headerRef}>
        <span className="section-tag">What We Cut</span>
        <h2 className="work-h2">
          BLADE
          <br />
          SET
        </h2>
      </div>
      <div className="work-track" ref={trackRef}>
        {works.map((work, i) => (
          <article className="work-card" key={work.id}>
            <div className="work-card-top">
              <span className="work-id">#{work.id}/{works.length.toString().padStart(2, '0')}</span>
              <span className="work-num">{String(i + 1).padStart(2, '0')}</span>
            </div>
            <div className="work-card-visual">
              <div className="work-card-slash" />
              <video autoPlay muted loop playsInline>
                <source src="/kata_reel.mp4" type="video/mp4" />
              </video>
            </div>
            <div className="work-card-body">
              <span className="work-tag">{work.tag}</span>
              <h3>{work.title}</h3>
              <p>{work.desc}</p>
            </div>
          </article>
        ))}
        <article className="work-card work-card-cta">
          <span className="work-cta-label">Ready?</span>
          <h3>BOOK THE BLADE</h3>
          <a href="#book" className="work-cta-link">
            Start a project →
          </a>
        </article>
      </div>
    </div>
  );
}
