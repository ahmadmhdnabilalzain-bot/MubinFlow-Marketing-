import React, { createContext, useContext } from 'react';
import { ARABIC, LATIN } from './fonts';
import { AR_RATIO, ZONE } from './theme';
import { EASE, prog } from './anim';

// Ids of text elements to hide (measurement renders); '*' hides all.
export const HideCtx = createContext<string[]>([]);
export const useHidden = (id?: string) => {
  const h = useContext(HideCtx);
  return h.includes('*') || (id !== undefined && h.includes(id));
};

export type Lang = 'en' | 'ar';

export type TB = {
  lines: string[];
  size: number;
  color: string;
  y: number;
  lang: Lang;
  f: number;
  inF: number;
  outF?: number;
  stagger?: number;
  weight?: number;
  pitch?: number;
  hide?: boolean;
  ls?: number;
  inLen?: number;
  outLen?: number;
  rise?: number;
  id?: string;
  x0?: number;
  x1?: number;
};

// Display pitch: tighter than body line heights (1.4 Latin, 1.7 Arabic).
const PITCH = { en: 1.1, ar: 1.3 };

export const TextBlock: React.FC<TB> = (p) => {
  const ar = p.lang === 'ar';
  const size = ar ? p.size * AR_RATIO : p.size;
  const pitch = size * (p.pitch ?? PITCH[p.lang]);
  const x0 = p.x0 ?? ZONE.x0;
  const x1 = p.x1 ?? ZONE.x1;
  return (
    <>
      {p.lines.map((t, i) => (
        <Line
          key={i}
          {...p}
          t={t}
          i={i}
          size={size}
          pitch={pitch}
          x0={x0}
          x1={x1}
        />
      ))}
    </>
  );
};

const Line: React.FC<
  TB & { t: string; i: number; size: number; pitch: number }
> = (p) => {
  const ar = p.lang === 'ar';
  const a = p.inF + (p.stagger ?? 6) * p.i;
  const pin = prog(p.f, a, a + (p.inLen ?? 9), EASE.enter);
  const pout =
    p.outF === undefined
      ? 0
      : prog(p.f, p.outF, p.outF + (p.outLen ?? 6), EASE.exit);
  const hidden = useHidden(p.id);
  const vis = hidden ? 0 : Math.min(1, pin * 1.6) * (1 - pout);
  const dy = (1 - pin) * p.pitch * (p.rise ?? 0.95) - pout * 14;
  const dx = (1 - pin) * 40 * (ar ? 1 : -1);
  return (
    <div
      data-text={p.id ?? ''}
      style={{
        position: 'absolute',
        left: p.x0,
        width: (p.x1 ?? 0) - (p.x0 ?? 0),
        top: p.y + p.i * p.pitch,
        height: p.pitch,
        overflow: 'hidden',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        opacity: vis,
      }}
    >
      <div
        style={{
          transform:
            pin >= 1 && pout === 0 ? 'none' : `translate(${dx}px, ${dy}px)`,
          whiteSpace: 'nowrap',
          fontFamily: ar ? ARABIC : LATIN,
          fontWeight: p.weight ?? 700,
          fontSize: p.size,
          lineHeight: 1,
          color: p.color,
          direction: ar ? 'rtl' : 'ltr',
          letterSpacing: ar ? 0 : (p.ls ?? 0),
        }}
        lang={p.lang}
      >
        {p.t}
      </div>
    </div>
  );
};

// A latin run (address) inside either language, always left to right.
export const LatinRun: React.FC<{
  t: string;
  size: number;
  color: string;
  id?: string;
}> = ({ t, size, color, id }) => (
  <span style={{ opacity: useHidden(id) ? 0 : 1 }}>
    <span
      dir="ltr"
      style={{
        fontFamily: LATIN,
        fontWeight: 700,
        fontSize: size,
        color,
        unicodeBidi: 'isolate',
        letterSpacing: 0,
      }}
    >
      {t}
    </span>
  </span>
);
