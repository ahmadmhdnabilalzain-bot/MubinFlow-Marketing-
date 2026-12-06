import React from 'react';
import { C, H, W } from '../theme';
import { EASE, mix, prog } from '../anim';
import { Bag } from '../draw/Bag';
import { Bean } from '../draw/Beans';
import { BottomScrim, Defs, Motes, Scene } from '../draw/Shared';

// Hook: the bag on the floor, large, in frame from frame 0.
export const S1: React.FC<{ f: number }> = ({ f }) => {
  const push = mix(1, 1.045, f / 75);
  const lift = (1 - prog(f, 0, 12, EASE.enter)) * 14;
  const sweep = mix(0.5, 0.9, f / 75);
  return (
    <Scene push={push}>
      <svg width={W} height={H} style={{ position: 'absolute' }}>
        <Defs />
        <defs>
          <linearGradient id="wallG" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={C.creamWarm} />
            <stop offset="0.6" stopColor={C.cream} />
            <stop offset="1" stopColor="#E4D6C0" />
          </linearGradient>
          <linearGradient id="floorG" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#7A5A44" />
            <stop offset="1" stopColor="#3A2A20" />
          </linearGradient>
        </defs>
        <rect width={W} height={H} fill="url(#wallG)" />
        <Window sweep={sweep} />
        <Shelf />
        <ellipse
          cx="540"
          cy="1000"
          rx="470"
          ry="560"
          fill="url(#glowG)"
          opacity="0.45"
        />
        <Floor />
        <g transform={`translate(0 ${lift})`}>
          <Bag x={278} y={746} scale={0.97} />
        </g>
        <Scatter />
      </svg>
      <BottomScrim strength={0.18} />
      <Motes frame={f} n={9} seed={11} tone={C.creamWarm} />
    </Scene>
  );
};

const Window: React.FC<{ sweep: number }> = ({ sweep }) => (
  <g>
    <g opacity={0.5 * sweep} filter="url(#b30)">
      <path
        d="M-120 120 L760 60 L1180 1280 L120 1290 Z"
        fill="#fff"
        opacity="0.55"
      />
    </g>
    {[250, 620].map((x) => (
      <rect
        key={x}
        x={x}
        y={-40}
        width={36}
        height={1300}
        fill={C.creamLo}
        opacity="0.35"
        filter="url(#b12)"
        transform={`skewX(-5)`}
      />
    ))}
    <rect
      x={-40}
      y={420}
      width={1200}
      height={30}
      fill={C.creamLo}
      opacity="0.3"
      filter="url(#b12)"
    />
  </g>
);

const Floor: React.FC = () => (
  <g>
    <rect x={0} y={1290} width={W} height={H - 1290} fill="url(#floorG)" />
    <rect x={0} y={1258} width={W} height={32} fill="#7A5A44" opacity="0.55" />
    <rect x={0} y={1286} width={W} height={4} fill="#000" opacity="0.4" />
    {[1330, 1400, 1500, 1640, 1810].map((y, i) => (
      <rect
        key={y}
        x={0}
        y={y}
        width={W}
        height={2 + i}
        fill="#000"
        opacity="0.3"
      />
    ))}
    <path
      d="M-100 1420 L880 1300 L1180 1300 L1180 1420 L120 1600 Z"
      fill="#fff"
      opacity="0.07"
      filter="url(#b30)"
    />
  </g>
);

const Scatter: React.FC = () => (
  <g>
    <Bean x={132} y={1470} s={1.4} rot={24} />
    <Bean x={196} y={1492} s={1.55} rot={-40} />
    <Bean x={920} y={1452} s={1.45} rot={62} />
    <Bean x={850} y={1528} s={1.7} rot={8} />
    <Bean x={60} y={1560} s={2.2} rot={-18} blur="b4" />
    <Bean x={1010} y={1600} s={2.4} rot={50} blur="b4" />
    <Bean x={960} y={1790} s={3.2} rot={-70} blur="b12" />
  </g>
);

// Far shelf and two pendant lamps: mid-depth shapes, softened by distance.
const Shelf: React.FC = () => (
  <g filter="url(#b4)" opacity="0.85">
    <rect x={0} y={318} width={1080} height={34} fill="#4A3426" />
    <rect x={40} y={344} width={1000} height={10} fill="#000" opacity="0.18" />
    {[90, 200, 700, 820].map((x, i) => (
      <g key={x}>
        <rect
          x={x}
          y={208 - (i % 2) * 20}
          width={78}
          height={110 + (i % 2) * 20}
          rx={14}
          fill="#8A6A52"
        />
        <rect
          x={x}
          y={208 - (i % 2) * 20}
          width={78}
          height={110 + (i % 2) * 20}
          rx={14}
          fill="#000"
          opacity="0.1"
        />
        <rect
          x={x + 8}
          y={250}
          width={62}
          height={60}
          rx={8}
          fill="#5A3A26"
          opacity="0.8"
        />
      </g>
    ))}
    <rect
      x={420}
      y={226}
      width={150}
      height={92}
      rx={12}
      fill={C.orange}
      opacity="0.8"
    />
    <rect x={440} y={244} width={110} height={44} rx={8} fill={C.creamWarm} />
    {[190, 880].map((x) => (
      <g key={x}>
        <line x1={x} x2={x} y1={0} y2={110} stroke="#3A2A20" strokeWidth={4} />
        <path d={`M${x - 70} 190 Q${x} 90 ${x + 70} 190 Z`} fill={C.orangeLo} />
        <ellipse
          cx={x}
          cy={196}
          rx={90}
          ry={50}
          fill={C.orangeGlow}
          opacity="0.35"
          filter="url(#b30)"
        />
      </g>
    ))}
  </g>
);
