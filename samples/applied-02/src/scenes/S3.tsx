import React from 'react';
import { C, H, W } from '../theme';
import { EASE, mix, prog } from '../anim';
import { Stamp } from '../draw/Stamp';
import { Van } from '../draw/Van';
import { BottomScrim, Defs, Motes, Scene } from '../draw/Shared';
import { RING } from './S2';

const M = [110, 325, 540, 755, 970];

// The day shown at a local frame: 2 at the cut, then one more every 18 frames.
export const dayOf = (f: number) => Math.min(5, 2 + Math.floor(f / 18));

// Days 2 to 5: the van moves marker to marker, the dots light on the beat.
export const S3: React.FC<{ f: number; ar: boolean }> = ({ f, ar }) => {
  const push = mix(1, 1.04, f / 75);
  const t = prog(f, 0, 54, EASE.move);
  const vx = mix(M[0], M[4], t);
  const dots = dayOf(f);
  return (
    <Scene push={push}>
      <svg width={W} height={H} style={{ position: 'absolute' }}>
        <Defs />
        <defs>
          <linearGradient id="gS3" x1="0" y1="0" x2="0.6" y2="1">
            <stop offset="0" stopColor="#F9D9B8" />
            <stop offset="0.3" stopColor={C.orangeHi} />
            <stop offset="0.55" stopColor={C.orange} />
            <stop offset="1" stopColor={C.orangeLo} />
          </linearGradient>
        </defs>
        <rect width={W} height={H} fill="url(#gS3)" />
        <circle cx={RING.cx} cy={RING.cy} r={560} fill="url(#glowG)" />
        <Stamp
          cx={RING.cx}
          cy={RING.cy}
          r={RING.r}
          lit={dots}
          ink={C.black}
          glyph=""
        />
        <Strip vx={vx} f={f} ar={ar} />
      </svg>
      <BottomScrim strength={0.4} />
      <Motes frame={f} n={9} seed={17} tone={C.creamWarm} />
    </Scene>
  );
};

const Strip: React.FC<{ vx: number; f: number; ar: boolean }> = ({
  vx,
  f,
  ar,
}) => {
  const xs = ar ? M.map((m) => 1080 - m) : M;
  const x = ar ? 1080 - vx : vx;
  return (
    <g>
      <Skyline />
      <rect
        x={0}
        y={1296}
        width={W}
        height={H - 1296}
        fill={C.floorLo}
        opacity="0.7"
      />
      {Array.from({ length: 9 }, (_, i) => (
        <rect
          key={i}
          x={((((i * 260 - f * 9) % 2340) + 2340) % 2340) - 260}
          y={1560 + (i % 2) * 6}
          width={150}
          height={14}
          rx={7}
          fill={C.cream}
          opacity="0.32"
        />
      ))}
      <rect x={0} y={1700} width={W} height={220} fill="#000" opacity="0.2" />
      <rect
        x={60}
        y={1290}
        width={960}
        height={10}
        rx={5}
        fill={C.black}
        opacity="0.75"
      />
      {xs.map((m, i) => {
        const on = ar ? m >= x - 20 : m <= x + 20;
        return (
          <g key={i}>
            <circle
              cx={m}
              cy={1295}
              r={22}
              fill={on ? C.cream : C.orangeLo}
              stroke={C.black}
              strokeWidth={6}
            />
          </g>
        );
      })}
      <Van
        x={ar ? x + 150 : x - 150}
        y={1118}
        scale={1.0}
        dir={ar ? -1 : 1}
        f={f}
      />
    </g>
  );
};

const Skyline: React.FC = () => (
  <g fill={C.orangeLo} opacity="0.55">
    {[
      [40, 1080, 90],
      [150, 1010, 70],
      [240, 1120, 110],
      [380, 960, 60],
      [460, 1060, 100],
      [590, 990, 80],
      [690, 1100, 120],
      [830, 930, 56],
      [900, 1040, 100],
    ].map(([x, y, w]) => (
      <rect key={x} x={x} y={y} width={w} height={1296 - y} />
    ))}
    <path d="M610 990 Q650 940 690 990 Z" />
    <rect x="648" y="900" width="6" height="90" />
  </g>
);
