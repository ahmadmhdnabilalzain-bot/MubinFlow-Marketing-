import React from 'react';
import { C, H, W } from '../theme';
import { mix, prog, EASE } from '../anim';
import { Bag } from '../draw/Bag';
import { Bean, Heap } from '../draw/Beans';
import { Stamp } from '../draw/Stamp';
import { BottomScrim, Defs, Motes, Scene } from '../draw/Shared';

export const PILL = { x: 140, y: 975, w: 800, h: 120 };

// End card ground: black, warm glow, the stamp mark turning on the ground,
// the pouch standing on a bean floor in the lower third.
export const S5: React.FC<{ f: number; hidePill?: boolean }> = ({
  f,
  hidePill = false,
}) => {
  const pa = hidePill ? 0 : prog(f, 6, 15, EASE.enter);
  const push = mix(1, 1.035, f / 135);
  const lit = prog(f, 0, 36, EASE.linear) * 5;
  return (
    <Scene push={push}>
      <svg width={W} height={H} style={{ position: 'absolute' }}>
        <Defs />
        <defs>
          <radialGradient id="gS5" cx="0.5" cy="0.28" r="0.8">
            <stop offset="0" stopColor="#8A5632" />
            <stop offset="0.45" stopColor="#3A2418" />
            <stop offset="1" stopColor={C.black} />
          </radialGradient>
        </defs>
        <rect width={W} height={H} fill="url(#gS5)" />
        <circle
          cx={540}
          cy={470}
          r={520}
          fill="url(#glowG)"
          opacity={0.38 + 0.05 * Math.sin(f / 18)}
        />
        <ellipse
          cx={540}
          cy={690}
          rx={440}
          ry={420}
          fill={C.black}
          opacity="0.5"
          filter="url(#b60)"
        />
        <rect
          x={0}
          y={1320}
          width={W}
          height={H - 1320}
          fill={C.floorLo}
          opacity="0.7"
        />
        <Heap x0={-40} x1={1120} floorY={1560} height={190} n={70} seed={13} />
        <ellipse
          cx={540}
          cy={1560}
          rx={660}
          ry={260}
          fill="#FFD9B0"
          opacity="0.5"
          filter="url(#b60)"
        />
        <Bag x={392} y={1450} scale={0.55} />
        <Heap
          x0={-60}
          x1={1140}
          floorY={1900}
          height={150}
          n={26}
          seed={33}
          sMin={2}
          sMax={3.2}
        />
        <Bean x={150} y={1770} s={1.8} rot={30} />
        <Bean x={930} y={1740} s={1.7} rot={-50} />
        <rect
          x={PILL.x}
          y={PILL.y + (1 - pa) * 24}
          width={PILL.w}
          height={PILL.h}
          rx={PILL.h / 2}
          fill={C.orange}
          opacity={pa}
        />
        <Stamp
          cx={540}
          cy={352}
          r={78}
          lit={lit}
          ink={C.orange}
          spin={f * 0.5}
        />
      </svg>
      <BottomScrim strength={0.3} />
      <Motes frame={f} n={7} seed={41} tone={C.orangeGlow} />
    </Scene>
  );
};
