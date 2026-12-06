import React from 'react';
import { C, H, W } from '../theme';
import { EASE, mix, prog } from '../anim';
import { Bag } from '../draw/Bag';
import { Cup } from '../draw/Cup';
import { Door, DoorDefs } from '../draw/Door';
import { BottomScrim, Defs, Motes, Scene } from '../draw/Shared';

// The door: the bag arrives on the step, the cup steams beside it.
export const S4: React.FC<{ f: number }> = ({ f }) => {
  const push = mix(1, 1.05, f / 90);
  const drop = 1 - prog(f, 3, 14, EASE.enter);
  const sh = 1 - drop;
  return (
    <Scene push={push}>
      <svg width={W} height={H} style={{ position: 'absolute' }}>
        <Defs />
        <DoorDefs />
        <defs>
          <linearGradient id="wallS4" x1="0" y1="0" x2="0.4" y2="1">
            <stop offset="0" stopColor={C.creamWarm} />
            <stop offset="1" stopColor="#DCCDB6" />
          </linearGradient>
          <linearGradient id="stepG" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#6A5242" />
            <stop offset="1" stopColor={C.floorLo} />
          </linearGradient>
        </defs>
        <rect width={W} height={H} fill="url(#wallS4)" />
        <path
          d="M-100 100 L800 40 L1180 1260 L-100 1280 Z"
          fill="#fff"
          opacity="0.28"
          filter="url(#b30)"
        />
        <Door x={250} y={640} w={580} h={655} />
        <rect x={0} y={1295} width={W} height={H - 1295} fill="url(#stepG)" />
        <rect x={0} y={1295} width={W} height={10} fill="#000" opacity="0.35" />
        <rect
          x={150}
          y={1300}
          width={780}
          height={26}
          fill="#000"
          opacity="0.22"
        />
        {[1380, 1480, 1620, 1800].map((y, i) => (
          <rect
            key={y}
            x={0}
            y={y}
            width={W}
            height={3 + i}
            fill="#000"
            opacity="0.3"
          />
        ))}
        {[-300, 60, 380, 700, 1020, 1400].map((x, i) => (
          <path
            key={x}
            d={`M${x} 1305 L${x + (x - 540) * 1.4} ${H}`}
            stroke="#000"
            strokeOpacity="0.28"
            strokeWidth={3 + (i % 2)}
          />
        ))}
        <rect
          x={160}
          y={1340}
          width={760}
          height={150}
          rx={10}
          fill={C.orangeLo}
          opacity="0.5"
        />
        <g transform={`translate(0 ${-drop * 760})`}>
          <Bag x={70} y={1296 - 716 * 0.85} scale={0.85} shadow={sh} />
        </g>
        <Cup x={800} y={1400} scale={0.85} f={f} />
      </svg>
      <BottomScrim strength={0.3} />
      <Motes frame={f} n={8} seed={29} tone={C.creamWarm} />
    </Scene>
  );
};
