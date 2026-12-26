import { useCallback, useEffect, useState } from 'react';
import { ScrollTrigger, startScroll, scrollToTarget, watchLayout, gsap, prefersReducedMotion } from './lib/motion';
import Slate from './components/Slate';
import Hud from './components/Hud';
import Nav from './components/Nav';
import Hero from './components/Hero';
import Reel from './components/Reel';
import Statement from './components/Statement';
import Services from './components/Services';
import Passes from './components/Passes';
import Refresh from './components/Refresh';
import Characters from './components/Characters';
import Katanites from './components/Katanites';
import HallOfFame from './components/HallOfFame';
import Contact from './components/Contact';
import Footer from './components/Footer';

export default function App() {
  const [ready, setReady] = useState(false);
  const onSlateDone = useCallback(() => setReady(true), []);

  useEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    window.scrollTo(0, 0);
    startScroll();
    const stop = watchLayout();
    return stop;
  }, []);

  // /#contact from another page or site: go there once the slate is done and the
  // pinned sections have been measured. The start-up above begins at the top.
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (!ready || !id) return;
    const t = setTimeout(() => scrollToTarget(document.getElementById(id)), 600);
    return () => clearTimeout(t);
  }, [ready]);

  // Headings de-squeeze like an anamorphic lens as they come into frame.
  useEffect(() => {
    if (!ready || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray('[data-desqueeze]').forEach((el) => {
        gsap.fromTo(
          el,
          { '--wdth': 64 },
          {
            '--wdth': Number(el.dataset.desqueeze) || 112,
            ease: 'none',
            scrollTrigger: { trigger: el, start: 'top 95%', end: 'top 45%', scrub: 0.6 },
          }
        );
      });
    });
    const t = setTimeout(() => ScrollTrigger.refresh(), 150);
    return () => {
      clearTimeout(t);
      ctx.revert();
    };
  }, [ready]);

  return (
    <>
      <a className="skip-link" href="#contact">
        Skip to booking
      </a>
      <Slate onDone={onSlateDone} />
      <Nav ready={ready} />
      <Hud />
      <main id="main">
        <Hero ready={ready} />
        <Reel />
        <Statement />
        <Services />
        <Passes />
        <Refresh />
        <Characters />
        <Katanites />
        <HallOfFame />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
