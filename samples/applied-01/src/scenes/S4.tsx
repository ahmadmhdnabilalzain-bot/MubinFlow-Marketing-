import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, col, lerp, prog, rnd, easeInOut, linear} from '../theme';
import {Box} from '../props';
import {Card} from '../Card';
import copy from '../copy.json';

const HOR = 800;

const Sky: React.FC<{dawn: number; f: number}> = ({dawn, f}) => (
  <>
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={C.black} />
        <stop offset="0.55" stopColor={col(dawn, [C.black, C.dark])} />
        <stop offset="1" stopColor={col(dawn, [C.night, C.orange])} />
      </linearGradient>
    </defs>
    <rect x="0" y="0" width="1080" height={HOR} fill="url(#sky)" />
    {Array.from({length: 16}, (_, i) => (
      <circle key={i} cx={80 + rnd(i) * 920} cy={280 + rnd(i + 20) * 380}
        r={3 + rnd(i + 40) * 3} fill={C.cream}
        opacity={0.8 * (1 - dawn) * (0.5 + 0.5 * Math.sin(f * 0.2 + i))} />
    ))}
  </>
);

// Shot 4: the box travels down a line while the sky turns to dawn.
export const S4: React.FC<{f: number}> = ({f}) => {
  const move = prog(f, 0, 66, easeInOut);
  const dawn = prog(f, 0, 74, linear);
  const y = lerp(420, HOR - 108, move);
  const s = 0.6;
  return (
    <AbsoluteFill style={{background: C.black}}>
      <svg width="1080" height="1920" style={{position: 'absolute'}}>
        <Sky dawn={dawn} f={f} />
        <line x1="540" y1="330" x2="540" y2={HOR} stroke={C.cream}
          strokeWidth="5" strokeDasharray="4 22" strokeDashoffset={-f * 1.2}
          strokeLinecap="round"
          opacity="0.6" />
        <rect x="0" y={HOR} width="1080" height={1920 - HOR}
          fill={C.black} />
        <rect x="0" y={HOR} width="1080" height="5" fill={C.orange} />
        <g transform={`translate(540 ${y}) scale(${s})`}><Box /></g>
      </svg>
      <Card ar={copy.t03.ar} en={copy.t03.en} f={f} at={6} y={880}
        arSize={84} enSize={76} arLh={1.5} enLh={1.2} color={C.cream} />
      <Card ar={copy.t03b.ar} en={copy.t03b.en} f={f} at={12} y={1110}
        arSize={48} enSize={44} arLh={1.6} enLh={1.35} weight={400}
        color={C.cream} gap={0} />
    </AbsoluteFill>
  );
};
