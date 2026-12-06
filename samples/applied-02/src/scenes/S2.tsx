import React from 'react';
import { C, H, W } from '../theme';
import { EASE, mix, prog } from '../anim';
import { Fall, Heap } from '../draw/Beans';
import { Stamp } from '../draw/Stamp';
import { BottomScrim, Defs, Motes, Scene } from '../draw/Shared';

export const RING = { cx: 540, cy: 760, r: 330 };

// Day 1: the stamp lands with the two-note crack at frame 75.
export const S2: React.FC<{ f: number; glyph: string }> = ({ f, glyph }) => {
  const push = mix(1, 1.045, f / 75);
  const hit = prog(f, 0, 5, EASE.exit);
  const sc = mix(1.42, 1, hit);
  const ripple = prog(f, 5, 24, EASE.enter);
  const lit = prog(f, 5, 12, EASE.linear) + prog(f, 51, 55, EASE.linear);
  return (
    <Scene push={push}>
      <svg width={W} height={H} style={{ position: 'absolute' }}>
        <Defs />
        <defs>
          <radialGradient id="gS2" cx="0.5" cy="0.4" r="0.7">
            <stop offset="0" stopColor="#8A5632" />
            <stop offset="0.5" stopColor="#3A2418" />
            <stop offset="1" stopColor={C.black} />
          </radialGradient>
        </defs>
        <rect width={W} height={H} fill="url(#gS2)" />
        <circle cx={540} cy={760} r={560} fill="url(#glowG)" opacity="0.5" />
        <circle
          cx={540}
          cy={760}
          r={300}
          fill={C.black}
          opacity="0.5"
          filter="url(#b30)"
        />
        <g
          opacity={hit > 0.02 ? 1 : 0}
          transform={`translate(540 760) scale(${sc}) translate(-540 -760)`}
        >
          <Stamp
            cx={540}
            cy={760}
            r={RING.r}
            lit={lit}
            ink={C.cream}
            glyph=""
          />
        </g>
        <circle
          cx={540}
          cy={760}
          r={RING.r + ripple * 300}
          fill="none"
          stroke={C.orangeHi}
          strokeWidth={10 * (1 - ripple)}
          opacity={0.5 * (1 - ripple)}
        />
        <rect x={0} y={1400} width={W} height={H - 1300} fill={C.floorLo} />
        <Heap x0={-40} x1={1120} floorY={1500} height={170} n={90} seed={5} />
        <Fall f={f} start={4} n={26} seed={9} x0={80} x1={1000} floorY={1430} />
        <Heap
          x0={-60}
          x1={1140}
          floorY={1830}
          height={190}
          n={34}
          seed={21}
          sMin={2}
          sMax={3.2}
        />
        <ellipse
          cx={540}
          cy={1480}
          rx={660}
          ry={260}
          fill="#FFD9B0"
          opacity="0.55"
          filter="url(#b60)"
        />
      </svg>
      <BottomScrim strength={0.3} />
      <Motes frame={f} n={8} seed={3} tone={C.orangeGlow} />
    </Scene>
  );
};
