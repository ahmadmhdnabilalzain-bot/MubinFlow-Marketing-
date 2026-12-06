import React from 'react';
import { C, H, W } from '../theme';
import { mix, prog, EASE } from '../anim';
import { Heap } from '../draw/Beans';
import { Stamp } from '../draw/Stamp';
import { BottomScrim, Defs, Motes, Scene } from '../draw/Shared';

// End card ground: black, warm glow, the stamp mark turning on the ground.
export const S5: React.FC<{ f: number; hidePill?: boolean }> = ({
  f,
  hidePill = false,
}) => {
  const pa = hidePill ? 0 : prog(f, 6, 15, EASE.enter);
  const push = mix(1, 1.035, f / 150);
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
          cy={660}
          rx={430}
          ry={340}
          fill={C.black}
          opacity="0.5"
          filter="url(#b60)"
        />
        <rect
          x={0}
          y={1290}
          width={W}
          height={H - 1290}
          fill={C.floorLo}
          opacity="0.7"
        />
        <Heap x0={-40} x1={1120} floorY={1480} height={190} n={80} seed={13} />
        <Heap
          x0={-60}
          x1={1140}
          floorY={1860}
          height={210}
          n={30}
          seed={33}
          sMin={2}
          sMax={3.2}
        />
        <ellipse
          cx={540}
          cy={1500}
          rx={660}
          ry={260}
          fill="#FFD9B0"
          opacity="0.55"
          filter="url(#b60)"
        />
        <path
          d={`M0 1290 L${W} 1290`}
          stroke={C.orange}
          strokeOpacity="0.4"
          strokeWidth="3"
        />
        <rect
          x={140}
          y={960 + (1 - pa) * 24}
          width={800}
          height={128}
          rx={64}
          fill={C.orange}
          opacity={pa}
        />
        <Stamp
          cx={540}
          cy={390}
          r={118}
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
