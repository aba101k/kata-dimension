import { useEffect, useRef, useState } from 'react';
import { gsap, prefersReducedMotion, pauseScroll, resumeScroll } from '../lib/motion';
import { loadImage } from '../lib/raster';
import './Slate.css';

const today = new Date();
const roll = `${String(today.getDate()).padStart(2, '0')}.${String(today.getMonth() + 1).padStart(2, '0')}.${String(today.getFullYear()).slice(2)}`;

/** Opening slate: counts a second of frames while fonts and the mark load, then claps. */
export default function Slate({ onDone }) {
  const rootRef = useRef(null);
  const stickRef = useRef(null);
  const frameRef = useRef(null);
  const flashRef = useRef(null);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    let alive = true;
    pauseScroll();
    document.documentElement.style.overflow = 'hidden';
    const finish = () => {
      document.documentElement.style.overflow = '';
      resumeScroll();
      setGone(true);
      onDone();
    };

    const assets = Promise.all([
      document.fonts?.ready ?? Promise.resolve(),
      loadImage('/brand/kata-logo.png').catch(() => null),
    ]);
    const atLeast = new Promise((r) => setTimeout(r, prefersReducedMotion() ? 0 : 900));
    const timeout = new Promise((r) => setTimeout(r, 4000));

    let tl;
    const counter = { f: 0 };
    const count = gsap.to(counter, {
      f: 23,
      duration: 1.1,
      ease: 'none',
      onUpdate: () => {
        if (frameRef.current) frameRef.current.textContent = String(Math.round(counter.f)).padStart(2, '0');
      },
    });

    Promise.race([Promise.all([assets, atLeast]), timeout]).then(() => {
      if (!alive) return;
      if (prefersReducedMotion()) {
        tl = gsap.to(rootRef.current, { autoAlpha: 0, duration: 0.3, onComplete: finish });
        return;
      }
      count.progress(1);
      if (frameRef.current) frameRef.current.textContent = '24';
      tl = gsap
        .timeline({ onComplete: finish })
        .to(stickRef.current, { rotate: 0, duration: 0.2, ease: 'power4.in' })
        .set(flashRef.current, { opacity: 1 })
        .to(rootRef.current.querySelector('.slate-board'), { y: 6, duration: 0.05, yoyo: true, repeat: 1 }, '<')
        .to(flashRef.current, { opacity: 0, duration: 0.18, ease: 'power2.out' }, '+=0.04')
        .to(
          rootRef.current,
          { clipPath: 'polygon(0% 0%, 100% 0%, 100% -32%, 0% 0%)', duration: 0.8, ease: 'power3.inOut' },
          '-=0.05'
        );
    });

    return () => {
      alive = false;
      count.kill();
      tl?.kill();
      document.documentElement.style.overflow = '';
    };
  }, [onDone]);

  if (gone) return null;

  return (
    <div className="slate" ref={rootRef} role="status" aria-label="Loading Kata Dimension">
      <div className="slate-board" aria-hidden="true">
        <div className="slate-stick slate-stick--top" ref={stickRef} />
        <div className="slate-stick slate-stick--base" />
        <dl className="slate-fields">
          <div className="slate-field slate-field--wide">
            <dt>Production</dt>
            <dd>Kata Dimension</dd>
          </div>
          <div className="slate-field">
            <dt>Scene</dt>
            <dd>01</dd>
          </div>
          <div className="slate-field">
            <dt>Take</dt>
            <dd>01</dd>
          </div>
          <div className="slate-field">
            <dt>Frame</dt>
            <dd ref={frameRef}>00</dd>
          </div>
          <div className="slate-field">
            <dt>Director</dt>
            <dd>@aba101k</dd>
          </div>
          <div className="slate-field">
            <dt>Roll</dt>
            <dd>{roll}</dd>
          </div>
          <div className="slate-field">
            <dt>Location</dt>
            <dd>Kigali</dd>
          </div>
        </dl>
      </div>
      <div className="slate-flash" ref={flashRef} />
    </div>
  );
}
