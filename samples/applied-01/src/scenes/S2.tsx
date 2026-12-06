import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, col, lerp, prog, rnd, easeOut, linear} from '../theme';
import {Bean, shade} from '../shapes';
import {Stamp} from '../shapes';

const CX = 540;
const CY = 640;
const N = 16;

// Sampled roast curve: a dip, a turning point, then a steady climb.
const curve = (u: number) => {
  const x = 190 + 700 * u;
  const dip = Math.exp(-((u - 0.18) ** 2) / 0.012) * 90;
  const y = 1160 - 220 * u ** 0.8 + dip * 0.9 - 40 * Math.sin(u * 3);
  return [x, y] as const;
};

const Beans: React.FC<{f: number}> = ({f}) => (
  <>
    {Array.from({length: N}, (_, i) => {
      const r = 80 + rnd(i + 1) * 170;
      const a = rnd(i + 9) * 6.283 + f * (0.045 + rnd(i + 3) * 0.02);
      const heat = prog(f, 62 + rnd(i + 5) * 14, 118, linear);
      const fill = col(heat, [C.sage, C.tan, C.brown, C.dark]);
      return (
        <g key={i} transform={`translate(${CX + Math.cos(a) * r}
          ${CY + Math.sin(a) * r}) rotate(${a * 57 + i * 40}) scale(0.38)`}>
          <Bean fill={fill} />
        </g>
      );
    })}
  </>
);

const Fins: React.FC<{f: number}> = ({f}) => (
  <g transform={`rotate(${f * 1.6} ${CX} ${CY})`} stroke={C.cream}
    strokeWidth="6" opacity="0.5" strokeLinecap="round">
    {[0, 1, 2, 3, 4, 5].map((i) => {
      const a = (i * 60 * Math.PI) / 180;
      return <line key={i} x1={CX + Math.cos(a) * 280}
        y1={CY + Math.sin(a) * 280} x2={CX + Math.cos(a) * 320}
        y2={CY + Math.sin(a) * 320} />;
    })}
  </g>
);

export const S2: React.FC<{f: number}> = ({f}) => {
  const d = prog(f, 66, 126, linear);
  const pts = Array.from({length: 61}, (_, i) => curve(i / 60));
  const shown = pts.slice(0, Math.max(2, Math.round(d * 60) + 1));
  const tip = shown[shown.length - 1];
  const stamp = prog(f, 105, 111, easeOut);
  const dim = lerp(1, 0.28, prog(f, 105, 117, easeOut));
  return (
    <AbsoluteFill style={{background: C.black}}>
      <svg width="1080" height="1920" style={{position: 'absolute'}}>
        <g opacity={dim}>
          <circle cx={CX} cy={CY} r="330" fill={C.night}
            stroke={C.cream} strokeWidth="10" />
          <Fins f={f} />
          <Beans f={f} />
          <polyline points={shown.map((p) => p.join(',')).join(' ')}
            fill="none" stroke={C.orange} strokeWidth="8"
            strokeLinecap="round" strokeLinejoin="round" />
          <circle cx={tip[0]} cy={tip[1]} r="14" fill={C.orange} />
        </g>
        <g transform={`translate(${CX} ${CY})
          scale(${1.15 * lerp(1.18, 1, stamp)})`}
          opacity={stamp}><Stamp /></g>
      </svg>
    </AbsoluteFill>
  );
};
export {shade};
