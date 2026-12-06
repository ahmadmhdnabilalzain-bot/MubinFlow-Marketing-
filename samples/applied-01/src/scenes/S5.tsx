import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, lerp, prog, easeOut} from '../theme';
import {Box, Door} from '../props';
import {Card} from '../Card';
import copy from '../copy.json';

const STEP = 970;

const Knock: React.FC<{f: number; at: number}> = ({f, at}) => {
  const p = prog(f, at, at + 9, easeOut);
  return <circle cx="540" cy="560" r={lerp(40, 150, p)} fill="none"
    stroke={C.black} strokeWidth="8" opacity={p > 0 ? 0.9 * (1 - p) : 0} />;
};

// Shot 5: the box lands on the step, two knocks.
export const S5: React.FC<{f: number}> = ({f}) => {
  const land = prog(f, 2, 16, easeOut);
  const y = lerp(300, STEP - 112, land);
  return (
    <AbsoluteFill style={{background: C.orange}}>
      <svg width="1080" height="1920" style={{position: 'absolute'}}>
        <g transform={`translate(540 640) scale(${lerp(1.0, 1.06, f / 90)})
          translate(-540 -640)`}>
          <g transform="translate(540 650)"><Door /></g>
          <rect x="290" y={STEP} width="500" height="34" fill={C.black} />
          <Knock f={f} at={30} />
          <Knock f={f} at={40} />
          <g transform={`translate(540 ${y}) scale(0.62)`}><Box /></g>
        </g>
      </svg>
      <Card ar={copy.t04.ar} en={copy.t04.en} f={f} at={9} y={1050}
        arSize={70} enSize={64} arLh={1.5} enLh={1.25} gap={0}
        color={C.black} />
    </AbsoluteFill>
  );
};
