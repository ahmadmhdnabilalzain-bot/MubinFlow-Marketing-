// Module 6: the type overlay. One fixed layer, one section per depth
// stop. Opacity follows scroll through a ref (no React render per
// frame); only the active index is React state, so reveals fire once
// per crossing.
import { useEffect, useRef, useState } from 'react';
import { STOPS } from '../config';
import { COPY } from '../copy';
import { useReducedMotion } from '../motion/reduced';
import { nearestStop } from '../scroll/stops';
import { scrollStore } from '../scroll/scrollStore';
import type { Locale } from '../types';
import { Magnetic } from '../interaction/Magnetic';
import { textBox } from '../scene/safeZone';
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

  // Publish the active copy block's rectangle for the scene's safe zone.
  useEffect(() => {
    const measure = () => {
      const parts = refs.current[active]
        ?.querySelectorAll('.kicker, .line-mask, .cta');
      if (!parts?.length) return;
      let [x0, y0, x1, y1] = [1e9, 1e9, -1e9, -1e9];
      parts.forEach((el) => {
        const r = el.getBoundingClientRect();
        [x0, y0] = [Math.min(x0, r.left), Math.min(y0, r.top)];
        [x1, y1] = [Math.max(x1, r.right), Math.max(y1, r.bottom)];
      });
      textBox.set({ x0, y0, x1, y1, valid: true });
    };
    measure();
    const id = setTimeout(measure, 400);
    addEventListener('resize', measure);
    void document.fonts.ready.then(measure);
    return () => {
      clearTimeout(id);
      removeEventListener('resize', measure);
    };
  }, [active, locale, reduced]);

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
