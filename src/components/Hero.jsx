import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Magnetic from './Magnetic';
import { splitIntoChars } from '../utils/splitChars';
import './Hero.css';

gsap.registerPlugin(ScrollTrigger);

export default function Hero({ ready }) {
  const wrapRef = useRef(null);
  const sectionRef = useRef(null);
  const videoWrapRef = useRef(null);
  const videoRef = useRef(null);
  const contentRef = useRef(null);
  const slashRef = useRef(null);
  const scrollHintRef = useRef(null);
  const titleLine1 = useRef(null);
  const titleLine2 = useRef(null);
  const titleLine3 = useRef(null);

  useEffect(() => {
    if (!ready) return;

    const ctx = gsap.context(() => {
      const chars1 = titleLine1.current?.querySelectorAll('.char') || [];
      const chars2 = titleLine2.current?.querySelectorAll('.char') || [];
      const chars3 = titleLine3.current?.querySelectorAll('.char') || [];
      const allChars = [...chars1, ...chars2, ...chars3];

      gsap.set(allChars, { y: '110%', opacity: 0, rotateX: -40 });
      gsap.set([contentRef.current?.querySelector('.hero-eyebrow'), contentRef.current?.querySelector('.hero-sub'), contentRef.current?.querySelector('.hero-cta')], {
        opacity: 0,
        y: 30,
      });
      gsap.set(slashRef.current, { scaleX: 0 });
      gsap.set(scrollHintRef.current, { opacity: 0 });

      const intro = gsap.timeline({ delay: 0.15 });
      intro
        .to(slashRef.current, { scaleX: 1, duration: 0.8, ease: 'power4.inOut' })
        .to(allChars, { y: '0%', opacity: 1, rotateX: 0, duration: 1, stagger: 0.025, ease: 'power4.out' }, '-=0.5')
        .to(contentRef.current?.querySelector('.hero-eyebrow'), { opacity: 1, y: 0, duration: 0.7 }, '-=0.6')
        .to(contentRef.current?.querySelector('.hero-sub'), { opacity: 1, y: 0, duration: 0.7 }, '-=0.5')
        .to(contentRef.current?.querySelector('.hero-cta'), { opacity: 1, y: 0, duration: 0.7 }, '-=0.5')
        .to(scrollHintRef.current, { opacity: 1, duration: 0.6 }, '-=0.3');

      const pinTl = gsap.timeline({
        scrollTrigger: {
          trigger: wrapRef.current,
          start: 'top top',
          end: '+=130%',
          pin: sectionRef.current,
          scrub: 1.2,
          anticipatePin: 1,
        },
      });

      pinTl
        .to(videoWrapRef.current, { scale: 1.15, opacity: 0.25, ease: 'none' }, 0)
        .to(contentRef.current, { y: -80, opacity: 0, ease: 'none' }, 0)
        .to(slashRef.current, { scaleX: 3, rotate: -35, opacity: 0.3, ease: 'none' }, 0)
        .to(scrollHintRef.current, { opacity: 0, ease: 'none' }, 0);

      if (videoRef.current) {
        gsap.to(videoRef.current, {
          scale: 1.2,
          ease: 'none',
          scrollTrigger: {
            trigger: wrapRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        });
      }
    }, wrapRef);

    return () => ctx.revert();
  }, [ready]);

  return (
    <div className="hero-wrap" ref={wrapRef}>
      <section id="hero" ref={sectionRef} data-section="hero">
        <div className="hero-slash" ref={slashRef} aria-hidden="true" />
        <div className="hero-bg" ref={videoWrapRef}>
          <video ref={videoRef} autoPlay muted loop playsInline>
            <source src="/kata_reel.mp4" type="video/mp4" />
          </video>
          <div className="hero-vignette" />
        </div>
        <div className="hero-content" ref={contentRef}>
          <p className="hero-eyebrow">🇷🇼 House of Katanites — Kigali</p>
          <h1 className="hero-title">
            <span className="hero-line" ref={titleLine1} aria-label="KATA">
              {splitIntoChars('KATA')}
            </span>
            <span className="hero-line y-line" ref={titleLine2} aria-label="/DIMEN">
              <span className="char y">/</span>
              {splitIntoChars('DIMEN')}
            </span>
            <span className="hero-line" ref={titleLine3} aria-label="SION">
              {splitIntoChars('SION')}
            </span>
          </h1>
          <p className="hero-sub">
            Brutalist animation films. VFX + CGI. Motion graphics that cut like a katana.
          </p>
          <Magnetic strength={0.25}>
            <a href="#book" className="hero-cta">
              <span>⚔</span> Book a Project
            </a>
          </Magnetic>
        </div>
        <div className="hero-scroll-hint" ref={scrollHintRef}>
          <span>Scroll to cut</span>
          <div className="hero-scroll-line" />
        </div>
      </section>
    </div>
  );
}
