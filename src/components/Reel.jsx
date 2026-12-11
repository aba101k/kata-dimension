import { useEffect, useRef, useState } from 'react';
import { gsap, prefersReducedMotion } from '../lib/motion';
import { SECTIONS } from '../data/content';
import './Reel.css';

/** Scene 02: the reel opens from a small frame to full bleed as you scroll in. */
export default function Reel() {
  const sectionRef = useRef(null);
  const frameRef = useRef(null);
  const videoRef = useRef(null);
  const capRef = useRef(null);
  const [muted, setMuted] = useState(true);

  useEffect(() => {
    const v = videoRef.current;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) v.play().catch(() => {});
      else v.pause();
    });
    io.observe(sectionRef.current);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap
        .timeline({
          defaults: { ease: 'none' },
          scrollTrigger: { trigger: sectionRef.current, start: 'top top', end: '+=120%', pin: true, scrub: 0.6 },
        })
        .fromTo(frameRef.current, { clipPath: 'inset(24% 30% 24% 30%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.7 })
        .fromTo(videoRef.current, { scale: 1.35 }, { scale: 1, duration: 0.7 }, 0)
        .fromTo(capRef.current, { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.2 }, 0.55);
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  return (
    <section id="reel" className="reel" ref={sectionRef} aria-labelledby="reel-title">
      <div className="reel-frame" ref={frameRef}>
        <video
          ref={videoRef}
          src="/media/kata-reel.mp4"
          muted={muted}
          loop
          playsInline
          preload="metadata"
          aria-label="Kata Dimension showreel"
        />
        <div className="reel-letterbox" aria-hidden="true" />
      </div>
      <div className="reel-cap" ref={capRef}>
        <h2 id="reel-title" className="reel-title">
          {SECTIONS.reel.title}
        </h2>
        <button className="btn btn--ghost reel-sound" type="button" aria-pressed={!muted} onClick={() => setMuted((m) => !m)}>
          {muted ? 'Turn sound on' : 'Turn sound off'}
        </button>
      </div>
    </section>
  );
}
