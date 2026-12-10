import { useEffect, useRef } from 'react';
import { gsap, prefersReducedMotion } from '../lib/motion';
import { CHARACTERS } from '../data/content';
import './Characters.css';

/** Cutouts ship at 1080 px and a 560 px "-sm" copy; phones show the grid, so they take the small one. */
const SIZES = '(max-width: 900px) 46vw, 80vw'; // desktop pieces fly past the camera, so they need the full size
const srcSet = (src) => (src.startsWith('/work/cut-') ? `${src.replace('.webp', '-sm.webp')} 560w, ${src} 1080w` : undefined);

const ITEMS = [
  ...CHARACTERS.map((c) => ({ ...c, kind: 'char' })),
  { src: '/work/ink-portrait.webp', alt: 'Ink drawing of a man in profile with coiled hair, a beaded necklace and imigongo triangles.', caption: 'Ink on paper', kind: 'ink' },
  { src: '/work/ink-guitar.webp', alt: 'Pencil drawing of an electric guitar whose headstock is the map of Africa.', caption: 'Pencil on paper', kind: 'ink' },
];
const GAP = 1100; // px of depth between pieces

/** X-ray lens: follows the pointer over a piece. */
function onLens(e) {
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  el.style.setProperty('--mx', `${((e.clientX - r.left) / r.width) * 100}%`);
  el.style.setProperty('--my', `${((e.clientY - r.top) / r.height) * 100}%`);
}

/** Scene 08: fly through the cast, layered in depth. */
export default function Characters() {
  const sectionRef = useRef(null);
  const worldRef = useRef(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const mm = gsap.matchMedia();
    mm.add('(min-width: 901px)', () => {
      const pieces = gsap.utils.toArray('.ch-piece', worldRef.current);
      const travel = (ITEMS.length - 1) * GAP;
      const depth = { z: 0 };
      const apply = () => {
        worldRef.current.style.transform = `translate3d(0,0,${depth.z}px)`;
        pieces.forEach((p, i) => {
          const z = -i * GAP + depth.z; // distance in front of the camera plane (negative = ahead)
          const near = gsap.utils.clamp(0, 1, 1 - (z - 150) / 450); // fades as it passes the lens
          const far = gsap.utils.clamp(0, 1, (z + 3000) / 1500); // fades in out of the fog
          p.style.opacity = String(Math.min(near, far));
          p.style.visibility = near <= 0.01 || far <= 0.01 ? 'hidden' : 'visible';
        });
      };
      apply();
      gsap.to(depth, {
        z: travel,
        ease: 'none',
        onUpdate: apply,
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: `+=${ITEMS.length * 75}%`,
          pin: true,
          scrub: 0.8,
        },
      });
      return () => {
        worldRef.current.style.transform = '';
        pieces.forEach((p) => {
          p.style.opacity = '';
          p.style.visibility = '';
        });
      };
    });
    return () => mm.revert();
  }, []);

  return (
    <section id="characters" className="chars" ref={sectionRef} aria-labelledby="chars-title">
      <div className="chars-head">
        <h2 id="chars-title" className="h2" data-desqueeze="112">
          Characters for games and film
        </h2>
        <p className="body">
          Designed and drawn by the Katanites. Move over a character to see it in x-ray.
        </p>
      </div>
      <div className="chars-stage">
        <div className="chars-world" ref={worldRef}>
          {ITEMS.map((it, i) => (
            <figure
              key={it.src}
              className={`ch-piece ch-piece--${it.kind}`}
              style={{ '--i': i, '--z': `${-i * GAP}px`, '--side': i % 2 ? 1 : -1 }}
            >
              <div className="ch-img" onPointerMove={onLens}>
                <img src={it.src} srcSet={srcSet(it.src)} sizes={SIZES} alt={it.alt} loading="lazy" decoding="async" />
                <img className="ch-xray" src={it.src} srcSet={srcSet(it.src)} sizes={SIZES} alt="" aria-hidden="true" loading="lazy" decoding="async" />
              </div>
              <figcaption className="ch-cap">{it.caption}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
