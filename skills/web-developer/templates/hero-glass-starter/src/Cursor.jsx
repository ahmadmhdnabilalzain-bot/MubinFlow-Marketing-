import { useEffect, useRef } from 'react';
import { pointer } from './clock.js';
import { coarse, reduced } from './params.js';

// A dot that sticks to the pointer and a ring that trails it.
export default function Cursor() {
  const dot = useRef();
  const ring = useRef();
  useEffect(() => {
    if (coarse || reduced) return undefined;
    document.documentElement.classList.add('has-cursor');
    const r = { x: innerWidth / 2, y: innerHeight / 2, s: 1 };
    let hot = false;
    const over = (e) => { hot = !!e.target.closest('a, [data-hot]'); };
    addEventListener('pointerover', over, { passive: true });
    let id = 0;
    const loop = () => {
      r.x += (pointer.px - r.x) * 0.16;
      r.y += (pointer.py - r.y) * 0.16;
      r.s += ((hot ? 2.6 : 1) - r.s) * 0.14;
      dot.current.style.transform = `translate3d(${pointer.px}px,`
        + `${pointer.py}px,0)`;
      ring.current.style.transform = `translate3d(${r.x}px,${r.y}px,0)`
        + ` scale(${r.s.toFixed(3)})`;
      id = requestAnimationFrame(loop);
    };
    id = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(id);
      removeEventListener('pointerover', over);
      document.documentElement.classList.remove('has-cursor');
    };
  }, []);
  if (coarse || reduced) return null;
  return (
    <>
      <div ref={dot} className="cur-dot" aria-hidden="true" />
      <div ref={ring} className="cur-ring" aria-hidden="true" />
    </>
  );
}
