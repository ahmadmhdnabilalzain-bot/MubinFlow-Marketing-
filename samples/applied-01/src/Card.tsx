import React from 'react';
import {ARABIC, LATIN} from './fonts';
import {prog, linear} from './theme';

export type CardProps = {
  ar: string; en: string[]; f: number; at: number;
  y: number; arSize: number; enSize: number; arLh: number; enLh: number;
  weight?: 400 | 700; color: string; gap?: number; x?: number; w?: number;
  still?: boolean; // present at its start frame, no entrance
};

// One bilingual card: Arabic block above, Latin block below, each aligned
// to the edge its direction starts from (arabic-titles.md).
export const Card: React.FC<CardProps> = (p) => {
  const x = p.x ?? 72;
  const w = p.w ?? 936;
  const slide = p.still ? 1 : prog(p.f, p.at, p.at + 9);
  const fade = p.still ? 1 : prog(p.f, p.at, p.at + 6, linear);
  const base: React.CSSProperties = {
    position: 'absolute', left: x, width: w, color: p.color,
    opacity: fade, fontWeight: p.weight ?? 700, unicodeBidi: 'isolate',
  };
  return (
    <>
      <div dir="rtl" lang="ar" style={{
        ...base, top: p.y, textAlign: 'right', fontFamily: ARABIC,
        fontSize: p.arSize, lineHeight: p.arLh,
        transform: `translateX(${40 * (1 - slide)}px)`,
      }}>{p.ar}</div>
      <div dir="ltr" lang="en" style={{
        ...base, textAlign: 'left', fontFamily: LATIN,
        top: p.y + p.arSize * p.arLh + (p.gap ?? 0),
        fontSize: p.enSize, lineHeight: p.enLh,
        transform: `translateX(${-40 * (1 - slide)}px)`,
      }}>{p.en.map((l, i) => <div key={i}>{l}</div>)}</div>
    </>
  );
};
