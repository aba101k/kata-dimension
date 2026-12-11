import { useEffect, useRef, useState } from 'react';
import { gsap, ScrollTrigger, prefersReducedMotion, scrollToTarget, visibleLoop } from '../lib/motion';
import { createLogoParticles } from '../gl/logoParticles';
import { HERO } from '../data/content';
import './Hero.css';

const TAN = Math.tan((16 * Math.PI) / 180);
const DIR = { x: Math.cos((16 * Math.PI) / 180), y: -Math.sin((16 * Math.PI) / 180) }; // along the blade, rising right
const UP = { x: DIR.y, y: -DIR.x }; // normal, pointing up-left
const LOGO_ASPECT = 1400 / 1039; // kata-logo.png, width over height
const finalWdth = () => (window.innerWidth < 900 ? 100 : 125); // the title's width axis once the intro lands

/**
 * Where the mark can sit without touching the title: beside the first line ("Kata", above "Dimension")
 * or above the whole title, whichever fits the larger mark. Returns { cx, cy, w } in stage pixels.
 * Measures the title's final shape, so it holds while the intro is still de-squeezing the type.
 */
function logoBox(stage, title) {
  const W = stage.clientWidth;
  const H = stage.clientHeight;
  const copy = title.offsetParent;
  const left = copy.offsetLeft + title.offsetLeft;
  const top = copy.offsetTop + title.offsetTop;
  const lineH = title.offsetHeight / 2;

  const probe = document.createElement('span');
  probe.textContent = 'Kata';
  probe.style.cssText = `position:absolute;left:0;top:0;visibility:hidden;white-space:nowrap;letter-spacing:-0.02em;font-variation-settings:'wdth' ${finalWdth()}`;
  title.appendChild(probe);
  const kataW = probe.getBoundingClientRect().width;
  probe.remove();

  const nav = document.querySelector('.nav')?.offsetHeight || 72;
  const gap = Math.max(16, H * 0.03);
  const ceiling = nav + gap;
  const right = W - left;
  const fit = (x0, x1, y0, y1) => ({ x0, x1, y0, y1, w: Math.max(0, Math.min(x1 - x0, (y1 - y0) * LOGO_ASPECT)) });
  const beside = fit(left + kataW + gap * 1.5, right, ceiling, top + lineH - gap * 0.5);
  const above = fit(left, right, ceiling, top - gap);
  const r = beside.w >= above.w ? beside : above;
  const w = Math.min(r.w * 0.94, W < 900 ? W * 0.9 : W * 0.5); // 6% slack for the tilt toward the pointer
  const cy = (r.y0 + r.y1) / 2;
  let cx = (r.x0 + r.x1) / 2;
  if (r === above && W >= 900) cx = Math.min(r.x1 - w / 2, Math.max(r.x0 + w / 2, W * 0.62));
  return { cx, cy, w };
}

/** Scene 01: the mark as a particle sculpture, cut along its own katana as you scroll. */
export default function Hero({ ready }) {
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const titleRef = useRef(null);
  const topRef = useRef(null);
  const bottomRef = useRef(null);
  const bladeRef = useRef(null);
  const bladeLineRef = useRef(null);
  const footRef = useRef(null);
  const hintRef = useRef(null);
  const glRef = useRef(null);
  const boxRef = useRef(null);
  const [glFailed, setGlFailed] = useState(false);

  // WebGL scene
  useEffect(() => {
    let disposed = false;
    let stopLoop = () => {};
    const canvas = canvasRef.current;
    const mobile = window.matchMedia('(max-width: 900px)').matches;
    createLogoParticles(canvas, { src: '/brand/kata-logo.png', mobile })
      .then((gl) => {
        if (disposed) return gl.destroy();
        glRef.current = gl;
        if (boxRef.current) gl.setLayout(boxRef.current);
        if (prefersReducedMotion()) gl.set({ assemble: 1 });
        stopLoop = visibleLoop(stageRef.current, gl.render);
      })
      .catch(() => setGlFailed(true));

    const onResize = () => glRef.current?.resize();
    window.addEventListener('resize', onResize);
    return () => {
      disposed = true;
      stopLoop();
      window.removeEventListener('resize', onResize);
      glRef.current?.destroy();
      glRef.current = null;
    };
  }, []);

  // Pointer: particles part around it, the mark tilts toward it
  useEffect(() => {
    const stage = stageRef.current;
    const move = (e) => glRef.current?.setPointer(e.clientX, e.clientY);
    const leave = () => glRef.current?.leavePointer();
    stage.addEventListener('pointermove', move);
    stage.addEventListener('pointerleave', leave);
    return () => {
      stage.removeEventListener('pointermove', move);
      stage.removeEventListener('pointerleave', leave);
    };
  }, []);

  // Keep the mark clear of the title: measure on load, once fonts are in, and on every resize
  useEffect(() => {
    let alive = true;
    const place = () => {
      const stage = stageRef.current;
      const title = titleRef.current;
      if (!alive || !stage || !title) return;
      const box = logoBox(stage, title);
      boxRef.current = box;
      glRef.current?.setLayout(box);
      stage.style.setProperty('--logo-cx', `${box.cx}px`);
      stage.style.setProperty('--logo-cy', `${box.cy}px`);
      stage.style.setProperty('--logo-w', `${box.w}px`);
    };
    place();
    document.fonts?.ready.then(place);
    const ro = new ResizeObserver(place);
    ro.observe(stageRef.current);
    return () => {
      alive = false;
      ro.disconnect();
    };
  }, []);

  // Geometry of the cut through the title, kept in step with layout
  useEffect(() => {
    const layout = () => {
      const t = titleRef.current;
      const stage = stageRef.current;
      if (!t || !stage) return;
      const w = t.offsetWidth;
      const h = t.offsetHeight;
      t.style.setProperty('--cut-l', `${h / 2 + (TAN * w) / 2}px`);
      t.style.setProperty('--cut-r', `${h / 2 - (TAN * w) / 2}px`);
      // the flash line passes through the title's centre at the same angle
      const sr = stage.getBoundingClientRect();
      const tr = t.getBoundingClientRect();
      const cx = tr.left - sr.left + w / 2;
      const cy = tr.top - sr.top + h / 2;
      const yAtCentre = cy - TAN * (sr.width / 2 - cx);
      bladeRef.current.style.top = `${yAtCentre}px`;
    };
    layout();
    const ro = new ResizeObserver(layout);
    ro.observe(titleRef.current);
    ro.observe(stageRef.current);
    return () => ro.disconnect();
  }, []);

  // Intro: the mark assembles, the title de-squeezes like an anamorphic lens
  useEffect(() => {
    if (!ready) return;
    if (prefersReducedMotion()) {
      gsap.set([titleRef.current, footRef.current, hintRef.current], { autoAlpha: 1 });
      return;
    }
    const assemble = { v: 0 };
    const tl = gsap.timeline();
    tl.to(assemble, {
      v: 1,
      duration: 2.6,
      ease: 'power2.out',
      onUpdate: () => glRef.current?.set({ assemble: assemble.v }),
    })
      .fromTo(
        titleRef.current,
        { autoAlpha: 0, '--wdth': 62, letterSpacing: '0.12em' },
        {
          autoAlpha: 1,
          '--wdth': () => (window.innerWidth < 900 ? 100 : 125),
          letterSpacing: '-0.02em',
          duration: 1.6,
          ease: 'expo.out',
        },
        0.25
      )
      .fromTo(footRef.current, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.9, ease: 'power3.out' }, 0.9)
      .fromTo(hintRef.current, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6 }, 1.6);
    // if WebGL is late, make sure it lands assembled
    const late = setTimeout(() => glRef.current?.set({ assemble: 1 }), 3200);
    return () => {
      clearTimeout(late);
      tl.kill();
    };
  }, [ready]);

  // Scroll: the cut
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      const prog = { cut: 0, scatter: 0 };
      const k = () => Math.min(window.innerWidth * 0.12, 180); // slide along the blade
      const m = () => Math.min(window.innerWidth * 0.025, 34); // open along the normal
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: '+=150%',
          pin: stageRef.current,
          scrub: 0.8,
          invalidateOnRefresh: true,
        },
      });
      tl.fromTo(bladeLineRef.current, { scaleX: 0 }, { scaleX: 1, duration: 0.12 }, 0)
        .fromTo(bladeRef.current, { opacity: 1 }, { opacity: 0, duration: 0.18 }, 0.2)
        .to(prog, { cut: 1, duration: 0.55, onUpdate: () => glRef.current?.set({ cut: prog.cut }) }, 0.06)
        .to(
          topRef.current,
          { x: () => -DIR.x * k() + UP.x * m(), y: () => -DIR.y * k() + UP.y * m(), duration: 0.55 },
          0.06
        )
        .to(
          bottomRef.current,
          { x: () => DIR.x * k() - UP.x * m(), y: () => DIR.y * k() - UP.y * m(), duration: 0.55 },
          0.06
        )
        .to(hintRef.current, { autoAlpha: 0, duration: 0.1 }, 0)
        .to(prog, { scatter: 1, duration: 0.5, onUpdate: () => glRef.current?.set({ scatter: prog.scatter }) }, 0.5)
        .to([titleRef.current, footRef.current], { autoAlpha: 0, y: -40, duration: 0.3 }, 0.62);
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  return (
    <section id="top" className="hero" ref={sectionRef} aria-labelledby="hero-title">
      <div className="hero-stage" ref={stageRef}>
        <canvas className="hero-canvas" ref={canvasRef} aria-hidden="true" />
        {glFailed && <img className="hero-fallback" src="/brand/kata-logo-inverse.png" alt="" />}
        <div className="hero-blade" ref={bladeRef} aria-hidden="true">
          <span ref={bladeLineRef} />
        </div>

        <div className="hero-copy">
          <h1 id="hero-title" className="hero-title" ref={titleRef}>
            <span className="sr-only">Kata Dimension</span>
            <span className="hero-half hero-half--top" ref={topRef} aria-hidden="true">
              <span>Kata</span>
              <span>Dimension</span>
            </span>
            <span className="hero-half hero-half--bottom" ref={bottomRef} aria-hidden="true">
              <span>Kata</span>
              <span>Dimension</span>
            </span>
          </h1>
          <div className="hero-foot" ref={footRef}>
            <p className="hero-lede">{HERO.lede}</p>
            <div className="hero-ctas">
              <a
                className="btn"
                href="#contact"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToTarget('#contact');
                }}
              >
                Book a project
              </a>
              <a
                className="btn btn--ghost"
                href="#reel"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToTarget('#reel');
                }}
              >
                Watch the reel
              </a>
            </div>
          </div>
        </div>

        <p className="hero-hint" ref={hintRef}>
          Scroll to cut
        </p>
      </div>
    </section>
  );
}
