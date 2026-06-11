import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Preloader from './components/Preloader';
import BinaryRain from './components/BinaryRain';
import FilmGrain from './components/FilmGrain';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Marquee from './components/Marquee';
import Manifesto from './components/Manifesto';
import WorkStrip from './components/WorkStrip';
import CutTape from './components/CutTape';
import Team from './components/Team';
import Book from './components/Book';
import Footer from './components/Footer';
import CustomCursor from './components/CustomCursor';
import ThreeBackground from './components/ThreeBackground';
import ScrollProgress from './components/ScrollProgress';
import { useSmoothScroll } from './hooks/useSmoothScroll';
import './App.css';

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const [ready, setReady] = useState(false);
  useSmoothScroll();

  useEffect(() => {
    if (!ready) return;
    const timer = setTimeout(() => ScrollTrigger.refresh(), 100);
    return () => clearTimeout(timer);
  }, [ready]);

  return (
    <>
      <Preloader onComplete={() => setReady(true)} />
      <BinaryRain />
      <FilmGrain />
      <CustomCursor />
      <ThreeBackground />
      <ScrollProgress />
      <Navbar ready={ready} />
      <main className={ready ? 'main-ready' : 'main-loading'}>
        <Hero ready={ready} />
        <Marquee />
        <Manifesto />
        <WorkStrip />
        <CutTape />
        <Team />
        <Book />
      </main>
      <Footer />
    </>
  );
}
