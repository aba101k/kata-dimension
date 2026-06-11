import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './Manifesto.css';

gsap.registerPlugin(ScrollTrigger);

const lines = [
  { text: 'THE BRUTALIST', accent: false },
  { text: 'EDITION', accent: true },
  { text: '150+ FRAMES CUT', accent: false },
  { text: 'PER PROJECT', accent: false },
  { text: 'ZERO APOLOGIES', accent: true },
];

export default function Manifesto() {
  const wrapRef = useRef(null);
  const pinRef = useRef(null);
  const linesRef = useRef([]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      linesRef.current.forEach((line, i) => {
        if (!line) return;
        gsap.fromTo(
          line,
          { opacity: 0.08, filter: 'blur(8px)', y: 60, scale: 0.95 },
          {
            opacity: i === 1 || i === 4 ? 1 : 0.35,
            filter: 'blur(0px)',
            y: 0,
            scale: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: wrapRef.current,
              start: `top+=${i * 18}% top`,
              end: `top+=${(i + 1) * 22}% top`,
              scrub: 1.5,
            },
          }
        );
      });

      ScrollTrigger.create({
        trigger: wrapRef.current,
        start: 'top top',
        end: '+=280%',
        pin: pinRef.current,
        anticipatePin: 1,
      });
    }, wrapRef);

    return () => ctx.revert();
  }, []);

  return (
    <div className="manifesto-wrap" ref={wrapRef} data-section="manifesto">
      <section className="manifesto" ref={pinRef}>
        <div className="manifesto-tag">The Cut Edition</div>
        <div className="manifesto-lines">
          {lines.map(({ text, accent }, i) => (
            <p
              key={text}
              className={`manifesto-line ${accent ? 'accent' : ''}`}
              ref={(el) => {
                linesRef.current[i] = el;
              }}
            >
              {text}
            </p>
          ))}
        </div>
        <p className="manifesto-body">
          A new world of motion. From Kigali to everywhere — we build visual worlds that hit hard. Every frame is a
          deliberate cut.
        </p>
        <div className="manifesto-index">
          <span>01</span>
          <span>/</span>
          <span>05</span>
        </div>
      </section>
    </div>
  );
}
