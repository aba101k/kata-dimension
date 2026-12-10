import { useEffect, useRef, useState } from 'react';
import { SCENES } from '../data/content';
import './Hud.css';

const FPS = 24;
const RUNTIME_S = 144; // the page plays as a 2:24 film

const tc = (frames) => {
  const f = frames % FPS;
  const s = Math.floor(frames / FPS);
  const p = (n) => String(n).padStart(2, '0');
  return `${p(Math.floor(s / 3600))}:${p(Math.floor(s / 60) % 60)}:${p(s % 60)}:${p(f)}`;
};

/** Viewfinder: corner marks, scroll timecode, current scene. */
export default function Hud() {
  const codeRef = useRef(null);
  const [scene, setScene] = useState(0);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(Math.max(window.scrollY / max, 0), 1) : 0;
      if (codeRef.current) codeRef.current.textContent = tc(Math.round(p * RUNTIME_S * FPS));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  useEffect(() => {
    const els = SCENES.map((s) => document.getElementById(s.id)).filter(Boolean);
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setScene(SCENES.findIndex((s) => s.id === e.target.id));
        });
      },
      { rootMargin: '-50% 0px -50% 0px' }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const current = SCENES[Math.max(scene, 0)];

  return (
    <div className="hud" aria-hidden="true">
      <span className="hud-corner hud-corner--tl" />
      <span className="hud-corner hud-corner--tr" />
      <span className="hud-corner hud-corner--bl" />
      <span className="hud-corner hud-corner--br" />
      <div className="hud-tc">
        <span className="hud-rec" />
        <span ref={codeRef}>00:00:00:00</span>
      </div>
      <div className="hud-scene">
        <span className="hud-scene-n">Sc {String(scene + 1).padStart(2, '0')}</span>
        <span key={current.id} className="hud-scene-title">
          {current.title}
        </span>
      </div>
    </div>
  );
}
