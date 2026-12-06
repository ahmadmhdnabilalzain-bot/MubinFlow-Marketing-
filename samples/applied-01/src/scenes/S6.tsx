import React from 'react';
import {AbsoluteFill} from 'remotion';
import {ARABIC, LATIN} from '../fonts';
import {C, lerp, prog, easeOut, linear} from '../theme';
import {Stamp} from '../shapes';
import {Card} from '../Card';
import copy from '../copy.json';

const fadeUp = (f: number, at: number): React.CSSProperties => ({
  opacity: prog(f, at, at + 6, linear),
  transform: `translateY(${30 * (1 - prog(f, at, at + 9))}px)`,
});

// Shot 6: the end card. Stamp, lockup, offer, URL, promise line.
export const S6: React.FC<{f: number}> = ({f}) => {
  const st = prog(f, 0, 6, easeOut);
  return (
    <AbsoluteFill style={{background: C.cream}}>
      <svg width="1080" height="1920" style={{position: 'absolute'}}>
        <g transform={`translate(540 380)
          scale(${0.58 * lerp(1.18, 1, st) * (1 + f * 0.0004)})`}
          opacity={0.35 + 0.65 * st}><Stamp rot={f * 0.5} /></g>
      </svg>
      <div style={{position: 'absolute', left: 0, width: 1080, top: 500,
        textAlign: 'center', color: C.black, ...fadeUp(f, 6)}}>
        <div dir="rtl" lang="ar" style={{fontFamily: ARABIC,
          fontWeight: 700, fontSize: 120, lineHeight: 1.1}}>
          {copy.lockup.ar}</div>
        <div lang="en" style={{fontFamily: LATIN, fontWeight: 700,
          fontSize: 52, letterSpacing: '0.06em', lineHeight: 1.2}}>
          {copy.lockup.en}</div>
      </div>
      <Card ar={copy.t05.ar} en={copy.t05.en} f={f} at={18} y={760}
        arSize={80} enSize={72} arLh={1.5} enLh={1.2} color={C.black} />
      <div lang="en" style={{position: 'absolute', left: 220, top: 1010,
        width: 640, height: 90, background: C.orange, color: C.black,
        borderRadius: 45, textAlign: 'center', lineHeight: '90px',
        fontFamily: LATIN, fontWeight: 700, fontSize: 44, ...fadeUp(f, 30)}}>
        {copy.url}</div>
      <Card ar={copy.t06.ar} en={copy.t06.en} f={f} at={42} y={1120}
        arSize={44} enSize={40} arLh={1.6} enLh={1.35} weight={400}
        color={C.black} />
    </AbsoluteFill>
  );
};
