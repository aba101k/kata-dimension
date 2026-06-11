import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import './Marquee.css';

const items = [
  'ANIMATION FILMS',
  'VFX + CGI',
  'MOTION GRAPHICS',
  'BRAND VISUALS',
  'BRUTALIST',
  'KATA DIMENSION',
];

export default function Marquee() {
  const trackRef = useRef(null);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const tween = gsap.to(track, {
      xPercent: -50,
      ease: 'none',
      duration: 22,
      repeat: -1,
    });

    return () => tween.kill();
  }, []);

  const content = [...items, ...items].map((item, i) => (
    <span className="m-item" key={`${item}-${i}`}>
      {item}
      <b>⚔</b>
    </span>
  ));

  return (
    <div className="marquee-wrap">
      <div className="marquee-inner" ref={trackRef}>
        {content}
      </div>
    </div>
  );
}
