import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import './Preloader.css';

export default function Preloader({ onComplete }) {
  const rootRef = useRef(null);
  const counterRef = useRef(null);
  const slashRef = useRef(null);
  const onCompleteRef = useRef(onComplete);
  const [done, setDone] = useState(false);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    const root = rootRef.current;
    const counter = counterRef.current;
    const slash = slashRef.current;
    if (!root || !counter || !slash) return;

    const obj = { val: 0 };

    const tl = gsap.timeline({
      onComplete: () => {
        setDone(true);
        onCompleteRef.current?.();
      },
    });

    tl.to(obj, {
      val: 100,
      duration: 2.2,
      ease: 'power2.inOut',
      onUpdate: () => {
        counter.textContent = String(Math.round(obj.val)).padStart(3, '0');
      },
    })
      .to(
        slash,
        {
          scaleX: 1,
          duration: 0.6,
          ease: 'power4.inOut',
        },
        '-=0.4'
      )
      .to(root, {
        clipPath: 'polygon(100% 0, 100% 0, 100% 100%, 100% 100%)',
        duration: 0.9,
        ease: 'power4.inOut',
      })
      .to(
        root,
        {
          opacity: 0,
          duration: 0.3,
          pointerEvents: 'none',
        },
        '-=0.1'
      );

    return () => tl.kill();
  }, []);

  if (done) return null;

  return (
    <div className="preloader" ref={rootRef}>
      <div className="preloader-inner">
        <img src="/kata_logo.png" alt="" className="preloader-logo" />
        <div className="preloader-slash" ref={slashRef} />
        <div className="preloader-meta">
          <span className="preloader-label">HOUSE OF KATANITES</span>
          <span className="preloader-counter" ref={counterRef}>
            000
          </span>
        </div>
      </div>
    </div>
  );
}
