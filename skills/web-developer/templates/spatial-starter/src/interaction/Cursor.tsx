// Module 5c: cursor follower, a dot plus a trailing ring. Blend mode
// difference keeps both visible on light and dark. Not rendered on
// touch devices. Grows over elements marked data-cursor.
import { motion, useMotionValue, useSpring } from 'motion/react';
import { useEffect, useState } from 'react';
import { isCoarse, pointerStore } from './pointer';

export function Cursor() {
  const [hot, setHot] = useState(false);
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const rx = useSpring(x, { stiffness: 160, damping: 20, mass: 0.5 });
  const ry = useSpring(y, { stiffness: 160, damping: 20, mass: 0.5 });

  useEffect(() => {
    const off = pointerStore.subscribe(() => {
      const { px, py } = pointerStore.get();
      x.set(px);
      y.set(py);
    });
    const over = (e: PointerEvent) =>
      setHot(!!(e.target as Element).closest?.('[data-cursor]'));
    addEventListener('pointerover', over, { passive: true });
    return () => {
      off();
      removeEventListener('pointerover', over);
    };
  }, [x, y]);

  if (isCoarse()) return null;
  return (
    <div className="cursor" aria-hidden="true">
      <motion.span className="cursor-dot" style={{ x, y }} />
      <motion.span className="cursor-ring" data-hot={hot}
        style={{ x: rx, y: ry }} />
    </div>
  );
}
