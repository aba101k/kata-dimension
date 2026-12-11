import { useCallback, useEffect, useRef } from 'react';
import { drawAscii, drawHalftone, dotMatrixSign } from '../lib/raster';
import { visibleLoop, prefersReducedMotion } from '../lib/motion';

/** Redraw a canvas effect when it first appears and when its size changes. */
function useCanvasEffect(draw) {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current;
    let w = 0;
    const ro = new ResizeObserver(([e]) => {
      const nw = Math.round(e.contentRect.width);
      if (nw && nw !== w) {
        w = nw;
        draw(c);
      }
    });
    ro.observe(c);
    return () => ro.disconnect();
  }, [draw]);
  return ref;
}

const halftone = (c) => drawHalftone(c, '/brand/kata-logo-inverse-sm.png', { cell: 6, contain: true });
const ASCII_DEFAULT = '/work/cut-court-runner-sm.webp';

function Halftone() {
  const ref = useCanvasEffect(halftone);
  return <canvas ref={ref} className="sv-canvas" aria-hidden="true" />;
}

function Ascii({ src }) {
  const draw = useCallback((c) => drawAscii(c, src || ASCII_DEFAULT, { cell: 8, contain: true, gamma: 0.55 }), [src]);
  const ref = useCanvasEffect(draw);
  return <canvas ref={ref} className="sv-canvas" aria-hidden="true" />;
}

function DotMatrix() {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current;
    let sign;
    let stop = () => {};
    document.fonts.ready.then(() => {
      sign = dotMatrixSign(c, 'KATA DIMENSION  MOTION GRAPHICS  ', { cell: 7 });
      if (prefersReducedMotion()) sign.frame(0);
      else stop = visibleLoop(c, sign.frame);
    });
    const ro = new ResizeObserver(() => sign?.resize());
    ro.observe(c);
    return () => {
      stop();
      ro.disconnect();
    };
  }, []);
  return <canvas ref={ref} className="sv-canvas" aria-hidden="true" />;
}

function ReelVideo({ className }) {
  const ref = useRef(null);
  useEffect(() => {
    const v = ref.current;
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? v.play().catch(() => {}) : v.pause()));
    io.observe(v);
    return () => io.disconnect();
  }, []);
  return <video ref={ref} className={className} src="/media/kata-reel.mp4" muted loop playsInline preload="none" aria-hidden="true" />;
}

export default function ServiceVisual({ fx, img }) {
  switch (fx) {
    case 'halftone-logo':
      return (
        <div className="sv sv--halftone">
          <Halftone />
          <img className="sv-reveal" src="/brand/kata-logo-inverse-sm.png" alt="" />
        </div>
      );
    case 'film':
      return (
        <div className="sv sv--film">
          <ReelVideo />
          <span className="sv-rec">Rec</span>
        </div>
      );
    case 'extrude':
      return (
        <div className="sv sv--extrude">
          <div className="sv-stack">
            {Array.from({ length: 7 }, (_, i) => (
              <img key={i} src={img} alt="" style={{ '--i': i }} />
            ))}
          </div>
        </div>
      );
    case 'dotmatrix':
      return (
        <div className="sv sv--dotmatrix">
          <DotMatrix />
        </div>
      );
    case 'tracking':
      return (
        <div className="sv sv--tracking">
          <img src={img} alt="" loading="lazy" />
          <span className="sv-track" style={{ '--x': '38%', '--y': '40%', '--s': '22%' }} data-label="mask" />
          <span className="sv-track" style={{ '--x': '22%', '--y': '14%', '--s': '18%', '--d': '0.6s' }} data-label="hand" />
          <span className="sv-track" style={{ '--x': '46%', '--y': '70%', '--s': '24%', '--d': '1.2s' }} data-label="drum" />
        </div>
      );
    case 'ink':
      return (
        <div className="sv sv--ink">
          <img src={img} alt="" loading="lazy" />
        </div>
      );
    case 'xray-video':
      return (
        <div className="sv sv--xray">
          <ReelVideo className="sv-xray" />
        </div>
      );
    case 'ascii':
      return (
        <div className="sv sv--ascii">
          <Ascii src={img} />
        </div>
      );
    case 'stereo':
      return (
        <div className="sv sv--stereo">
          <span className="sv-eye">
            <img src={img} alt="" loading="lazy" />
          </span>
          <span className="sv-eye sv-eye--r">
            <img src={img} alt="" loading="lazy" />
          </span>
        </div>
      );
    case 'cutout':
      return (
        <div className="sv sv--cutout">
          <img src={img} alt="" loading="lazy" />
        </div>
      );
    default:
      return (
        <div className="sv sv--plain">
          <img src={img} alt="" loading="lazy" />
        </div>
      );
  }
}
