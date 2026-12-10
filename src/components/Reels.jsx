import { useEffect, useRef, useState } from 'react';
import { REELS } from '../data/content';
import './Reels.css';

const EMBED_SRC = 'https://www.instagram.com/embed.js';

function loadInstagram() {
  if (window.instgrm) {
    window.instgrm.Embeds.process();
    return;
  }
  if (document.querySelector(`script[src="${EMBED_SRC}"]`)) return;
  const s = document.createElement('script');
  s.src = EMBED_SRC;
  s.async = true;
  s.onload = () => window.instgrm?.Embeds.process();
  document.body.appendChild(s);
}

const embedHtml = (url) =>
  `<blockquote class="instagram-media" data-instgrm-captioned data-instgrm-permalink="${url}?utm_source=ig_embed&amp;utm_campaign=loading" data-instgrm-version="14" style="background:transparent;border:0;margin:0;max-width:540px;min-width:300px;padding:0;width:100%;"><a class="btn btn--ghost" href="${url}" target="_blank" rel="noreferrer">Watch on Instagram</a></blockquote>`;

/** One monitor. The embed markup is set once; Instagram rewrites it, React never touches it again. */
function Monitor({ reel, load }) {
  return (
    <figure className="monitor">
      <div className="monitor-bar" aria-hidden="true">
        <span>{reel.cam}</span>
        <span className="monitor-rec">Rec</span>
      </div>
      <div className="monitor-screen">
        {load ? (
          <div className="monitor-embed" dangerouslySetInnerHTML={{ __html: embedHtml(reel.url) }} />
        ) : (
          <a className="btn btn--ghost" href={reel.url} target="_blank" rel="noreferrer">
            Watch on Instagram
          </a>
        )}
      </div>
      <figcaption className="monitor-cap">{reel.title}</figcaption>
    </figure>
  );
}

/** Scene 07: work straight from the studio's Instagram, on set monitors. */
export default function Reels() {
  const ref = useRef(null);
  const [load, setLoad] = useState(false);

  useEffect(() => {
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setLoad(true);
          io.disconnect();
        }
      },
      { rootMargin: '80% 0px' }
    );
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (load) loadInstagram();
  }, [load]);

  return (
    <section id="shot" className="scene reels" ref={ref} aria-labelledby="shot-title">
      <div className="wrap reels-head">
        <h2 id="shot-title" className="h2" data-desqueeze="112">
          Shot by Kata
        </h2>
        <p className="body">Brand films, cinematography and 3D product spots, straight from our Instagram.</p>
      </div>
      <div className="reels-row">
        {REELS.map((r) => (
          <Monitor key={r.id} reel={r} load={load} />
        ))}
      </div>
    </section>
  );
}
