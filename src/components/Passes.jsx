import { useEffect, useRef, useState } from 'react';
import { gsap, ScrollTrigger, prefersReducedMotion, visibleLoop, scrollToY } from '../lib/motion';
import { createPasses } from '../gl/passes';
import { PASSES } from '../data/content';
import './Passes.css';

const FRAME = '/work/char-staff-bearer.webp';
const TRACKS = [
  { label: 'head', x: 50, y: 13, s: 12 },
  { label: 'hand', x: 68, y: 26, s: 10 },
  { label: 'orb', x: 7, y: 10, s: 11 },
  { label: 'staff tip', x: 95, y: 46, s: 7 },
  { label: 'feet', x: 46, y: 94, s: 14 },
];

function clock() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}  ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
}

/** Scene 05: one character frame, eight passes, scrubbed by scroll. */
export default function Passes() {
  const sectionRef = useRef(null);
  const canvasRef = useRef(null);
  const glRef = useRef(null);
  const stRef = useRef(null);
  const activeRef = useRef(0);
  const [active, setActive] = useState(0);
  const [failed, setFailed] = useState(false);
  const [time, setTime] = useState(clock);

  // Build the GL scene only when the section is near, then render while visible
  useEffect(() => {
    let stop = () => {};
    let disposed = false;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        createPasses(canvasRef.current, { src: FRAME })
          .then((gl) => {
            if (disposed) return gl.destroy();
            glRef.current = gl;
            gl.setProgress(stRef.current?.progress ?? activeRef.current / PASSES.length, PASSES.length);
            stop = visibleLoop(canvasRef.current, gl.render);
          })
          .catch(() => setFailed(true));
      },
      { rootMargin: '100% 0px' }
    );
    io.observe(sectionRef.current);
    const onResize = () => glRef.current?.resize();
    window.addEventListener('resize', onResize);
    return () => {
      disposed = true;
      io.disconnect();
      stop();
      window.removeEventListener('resize', onResize);
      glRef.current?.destroy();
      glRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (PASSES[active].id !== 'cctv') return;
    const t = setInterval(() => setTime(clock()), 1000);
    return () => clearInterval(t);
  }, [active]);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      stRef.current = ScrollTrigger.create({
        trigger: sectionRef.current,
        start: 'top top',
        end: `+=${PASSES.length * 60}%`,
        pin: true,
        scrub: true,
        onUpdate: (self) => {
          const i = glRef.current
            ? glRef.current.setProgress(self.progress, PASSES.length)
            : Math.min(PASSES.length - 1, Math.floor(self.progress * PASSES.length));
          if (i !== activeRef.current) {
            activeRef.current = i;
            setActive(i);
          }
        },
      });
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  const choose = (i) => {
    const st = stRef.current;
    if (st) {
      scrollToY(st.start + ((i + 0.3) / PASSES.length) * (st.end - st.start));
    } else {
      activeRef.current = i;
      setActive(i);
      glRef.current?.setProgress(i / PASSES.length, PASSES.length);
    }
  };

  const pass = PASSES[active];

  return (
    <section id="passes" className="passes" ref={sectionRef} aria-labelledby="passes-title">
      <div className="passes-copy">
        <h2 id="passes-title" className="h2" data-desqueeze="112">
          Eight ways to see a frame
        </h2>
        <p className="body">
          Before we light, track or composite a shot, we take it apart. Here is one of our character frames, pass by pass.
        </p>
        <ol className="passes-list">
          {PASSES.map((p, i) => (
            <li key={p.id} className={i === active ? 'is-active' : ''}>
              <button type="button" onClick={() => choose(i)} aria-current={i === active ? 'step' : undefined}>
                <span className="passes-n">{i + 1}</span>
                <span className="passes-name">{p.name}</span>
              </button>
              <p className="passes-use">{p.use}</p>
            </li>
          ))}
        </ol>
      </div>

      <figure className="passes-view">
        <div className="passes-frame">
          <canvas ref={canvasRef} aria-hidden="true" />
          {failed && <img src={FRAME} alt="" />}
          {pass.id === 'tracking' && (
            <div className="passes-overlay" aria-hidden="true">
              {TRACKS.map((t) => (
                <span
                  key={t.label}
                  className="passes-track"
                  style={{ left: `${t.x}%`, top: `${t.y}%`, width: `${t.s}%` }}
                  data-label={t.label}
                />
              ))}
            </div>
          )}
          {pass.id === 'cctv' && (
            <div className="passes-overlay passes-cctv" aria-hidden="true">
              <span className="passes-cctv-cam">CAM 03  KIGALI</span>
              <span className="passes-cctv-rec">REC</span>
              <span className="passes-cctv-time">{time}</span>
            </div>
          )}
        </div>
        <figcaption className="passes-cap">
          <span>
            {active + 1}/{PASSES.length}
          </span>
          <span aria-live="polite">{pass.name}</span>
        </figcaption>
      </figure>
    </section>
  );
}
