import { useEffect, useRef } from 'react';
import './BinaryRain.css';

export default function BinaryRain() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let frameId;
    let w = 0;
    let h = 0;
    const cols = [];
    const fontSize = 14;
    const chars = ['0', '1', '⚔', '0', '1', '1', '0'];

    const resize = () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
      const columnCount = Math.ceil(w / fontSize);
      cols.length = 0;
      for (let i = 0; i < columnCount; i++) {
        cols.push({
          x: i * fontSize,
          y: Math.random() * h,
          speed: 0.4 + Math.random() * 1.2,
          char: chars[Math.floor(Math.random() * chars.length)],
        });
      }
    };

    const draw = () => {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.08)';
      ctx.fillRect(0, 0, w, h);

      ctx.font = `${fontSize}px "Space Mono", monospace`;

      cols.forEach((col) => {
        const alpha = 0.08 + Math.random() * 0.12;
        ctx.fillStyle = Math.random() > 0.92 ? 'rgba(232,255,0,0.35)' : `rgba(255,255,255,${alpha})`;
        ctx.fillText(col.char, col.x, col.y);

        col.y += col.speed * fontSize * 0.15;
        if (col.y > h + fontSize) {
          col.y = -fontSize;
          col.char = chars[Math.floor(Math.random() * chars.length)];
        }
        if (Math.random() > 0.98) {
          col.char = chars[Math.floor(Math.random() * chars.length)];
        }
      });

      frameId = requestAnimationFrame(draw);
    };

    resize();
    draw();
    window.addEventListener('resize', resize);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="binary-rain" aria-hidden="true" />;
}
