import React from 'react';
import { C, H, W } from '../theme';
import { EASE, mix, prog } from '../anim';
import { Stamp } from '../draw/Stamp';
import { Van } from '../draw/Van';
import { BottomScrim, Defs, Motes, Scene } from '../draw/Shared';
import { RING } from './S2';
import { DOME, MINARET, SKYLINE } from '../geometry';

const M = [110, 325, 540, 755, 970];

// The day shown at a local frame (global 150 + f): 3, then 4 at 171, 5 at 193.
export const dayOf = (f: number) => (f < 21 ? 3 : f < 43 ? 4 : 5);

// Days 3 to 5: the van moves marker to marker, the dots light with the digit.
export const S3: React.FC<{ f: number; ar: boolean }> = ({ f, ar }) => {
  const push = mix(1, 1.04, f / 75);
  const vx = mix(M[2], M[4], prog(f, 0, 43, EASE.move));
  const dots = 3 + prog(f, 21, 25, EASE.linear) + prog(f, 43, 47, EASE.linear);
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
    {SKYLINE.map(([x, y, w, h]) => (
      <rect key={x} x={x} y={y} width={w} height={h} />
    ))}
    <path
      d={`M${DOME[0]} ${DOME[1] + DOME[3]} Q${DOME[0] + DOME[2] / 2} ${DOME[1] - DOME[3]} ${DOME[0] + DOME[2]} ${DOME[1] + DOME[3]} Z`}
    />
    <rect
      x={MINARET[0]}
      y={MINARET[1]}
      width={MINARET[2]}
      height={MINARET[3]}
    />
  </g>
);
