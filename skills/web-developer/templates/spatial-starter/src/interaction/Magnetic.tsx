// Module 5b: magnetic link. The element is pulled toward the pointer
// inside a radius and springs back on leave. Works on any child.
import { motion, useMotionValue, useSpring } from 'motion/react';
import { useRef, type ReactNode } from 'react';
import { isReducedMotion } from '../motion/reduced';

interface Props {
  children: ReactNode;
  href?: string;
  strength?: number;
  radius?: number;
  className?: string;
}

export function Magnetic({
  children, href, strength = 0.35, radius = 90, className,
}: Props) {
  const ref = useRef<HTMLAnchorElement>(null);
  const cfg = { stiffness: 220, damping: 16, mass: 0.4 };
  const x = useSpring(useMotionValue(0), cfg);
  const y = useSpring(useMotionValue(0), cfg);

  const onMove = (e: React.PointerEvent) => {
    const el = ref.current;
    if (!el || isReducedMotion()) return;
    const r = el.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2);
    const dy = e.clientY - (r.top + r.height / 2);
    const near = Math.hypot(dx, dy) < Math.max(r.width, r.height) / 2 + radius;
    x.set(near ? dx * strength : 0);
    y.set(near ? dy * strength : 0);
  };
  const reset = () => { x.set(0); y.set(0); };

  return (
    <span className="magnetic-zone" onPointerMove={onMove}
      onPointerLeave={reset}>
      <motion.a ref={ref} href={href} className={className}
        data-cursor="link" style={{ x, y }}>
        {children}
      </motion.a>
    </span>
  );
}
