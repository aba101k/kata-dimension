import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './CutTape.css';

gsap.registerPlugin(ScrollTrigger);

export default function CutTape() {
  const wrapRef = useRef(null);
  const pinRef = useRef(null);
  const textRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const text = textRef.current;
      const wrap = wrapRef.current;
      if (!text || !wrap) return;

      const words = text.querySelectorAll('.cut-word');

      ScrollTrigger.create({
        trigger: wrap,
        start: 'top top',
        end: '+=180%',
        pin: pinRef.current,
        scrub: 1,
        anticipatePin: 1,
      });

      gsap.to(text, {
        x: () => -(text.scrollWidth - window.innerWidth),
        ease: 'none',
        scrollTrigger: {
          trigger: wrap,
          start: 'top top',
          end: '+=180%',
          scrub: 1.2,
        },
      });

      gsap.fromTo(
        words,
        { opacity: 0.05, filter: 'blur(10px)' },
        {
          opacity: 1,
          filter: 'blur(0px)',
          stagger: 0.04,
          ease: 'none',
          scrollTrigger: {
            trigger: wrap,
            start: 'top 80%',
            end: 'top 20%',
            scrub: true,
          },
        }
      );
    }, wrapRef);

    return () => ctx.revert();
  }, []);

  const segments = ['CUT', 'FRAME', 'RENDER', 'RELEASE', 'REPEAT'];

  return (
    <div className="cut-wrap" ref={wrapRef} data-section="cut">
      <div className="cut-tape" ref={pinRef}>
        <div className="cut-label">Production Pipeline</div>
        <div className="cut-text" ref={textRef}>
          {[...segments, ...segments, ...segments, ...segments].map((word, i) => (
            <span key={`${word}-${i}`} className={`cut-word ${i % 2 === 1 ? 'y' : ''}`}>
              {word}
              <span className="slash"> / </span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
