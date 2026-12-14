// Module 6: the type overlay. One fixed layer, one section per depth
// stop. Opacity follows scroll through a ref (no React render per
// frame); only the active index is React state, so reveals fire once
// per crossing.
import { useEffect, useRef, useState } from 'react';
import { STOPS } from '../config';
import { COPY } from '../copy';
import { useReducedMotion } from '../motion/reduced';
import { nearestStop } from '../scroll/useCameraRail';
import { scrollStore } from '../scroll/scrollStore';
import type { Locale } from '../types';
import { Magnetic } from '../interaction/Magnetic';
import { SplitLines } from './SplitLines';

const SPAN = 0.3;
const weight = (p: number, at: number) =>
  Math.max(0, 1 - Math.abs(p - at) / SPAN);

export function Overlay({ locale }: { locale: Locale }) {
  const reduced = useReducedMotion();
  const refs = useRef<(HTMLElement | null)[]>([]);
  const [active, setActive] = useState(0);
  const copy = COPY[locale];

  useEffect(() => {
    if (reduced) return;
    const update = () => {
      const p = scrollStore.get().progress;
      STOPS.forEach((s, i) => {
        const el = refs.current[i];
        if (el) el.style.opacity = String(weight(p, s.at) ** 0.8);
      });
      setActive(nearestStop(p));
    };
    update();
    return scrollStore.subscribe(update);
  }, [reduced]);

  return (
    <div className="overlay">
      {STOPS.map((s, i) => (
        <section key={s.id} className="stop" data-active={active === i}
          ref={(el) => { refs.current[i] = el; }}
          aria-labelledby={`h-${s.id}`}>
          <p className="kicker">{copy.stops[i].kicker}</p>
          <SplitLines id={`h-${s.id}`} lines={copy.stops[i].lines}
            fit={copy.stops[i].fit} show={reduced || active === i} />
          {i === STOPS.length - 1 && (
            <Magnetic href="#start" className="cta">{copy.cta}</Magnetic>
          )}
        </section>
      ))}
    </div>
  );
}
