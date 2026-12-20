// The one door to @react-three/fiber. Every canvas here is a BudgetCanvas:
// it stops drawing while it is off screen or the tab is hidden, caps the
// pixel ratio at 2, and under reduced motion draws on demand only (a
// still, redrawn on resize), never a running loop (WebGL budget, 4sh 67).
import { useEffect, useState, type ComponentProps } from 'react';
import { Canvas } from '@react-three/fiber';
export { useFrame, useThree } from '@react-three/fiber';

type Dpr = number | [number, number];

const capDpr = (dpr: Dpr): Dpr => (Array.isArray(dpr)
  ? [Math.min(dpr[0], 2), Math.min(dpr[1], 2)] : Math.min(dpr, 2));

const reducedMotion = () =>
  matchMedia('(prefers-reduced-motion: reduce)').matches;

function useOnScreen(el: Element | null): boolean {
  const [on, setOn] = useState(true);
  useEffect(() => {
    if (!el) return undefined;
    let seen = true;
    let shown = !document.hidden;
    const sync = () => setOn(seen && shown);
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      sync();
    });
    io.observe(el);
    const vis = () => {
      shown = !document.hidden;
      sync();
    };
    document.addEventListener('visibilitychange', vis);
    return () => {
      io.disconnect();
      document.removeEventListener('visibilitychange', vis);
    };
  }, [el]);
  return on;
}

type Props = Omit<ComponentProps<typeof Canvas>, 'dpr' | 'frameloop'>
  & { dpr?: Dpr };

export function BudgetCanvas({ dpr = [1, 2], onCreated, ...rest }: Props) {
  const [el, setEl] = useState<Element | null>(null);
  const on = useOnScreen(el);
  const [calm] = useState(reducedMotion);
  return (
    <Canvas
      {...rest}
      dpr={capDpr(dpr)}
      frameloop={on && !calm ? 'always' : 'demand'}
      onCreated={(state) => {
        setEl(state.gl.domElement);
        onCreated?.(state);
      }}
    />
  );
}
