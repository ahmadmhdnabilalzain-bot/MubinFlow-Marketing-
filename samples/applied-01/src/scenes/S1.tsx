import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, col, lerp, prog, easeOut} from '../theme';
import {Bean} from '../shapes';
import {Card} from '../Card';
import copy from '../copy.json';

// Shot 1, the hook: a green bean turns into a roasted one.
export const S1: React.FC<{f: number}> = ({f}) => {
  const t = prog(f, 0, 59, easeOut);
  const fill = col(t, [C.sage, C.tan, C.brown, C.dark]);
  const ring = prog(f, 4, 59, easeOut);
  return (
    <AbsoluteFill style={{background: C.cream}}>
      <svg width="1080" height="1920" style={{position: 'absolute'}}>
        <circle cx="540" cy="580" r={lerp(260, 470, ring)}
          fill={C.orange} opacity={0.14 * (1 - ring * 0.4)} />
        <circle cx="540" cy="580" r={lerp(200, 340, ring)}
          fill={C.orange} opacity={0.16} />
        <g transform={`translate(540 580) rotate(${lerp(18, 6, t)})
          scale(${lerp(1.9, 2.0, t)})`}>
          <Bean fill={fill} />
        </g>
      </svg>
      <Card ar={copy.t01.ar} en={copy.t01.en} f={f} at={0} still
        y={930} arSize={110} enSize={100} arLh={1.5} enLh={1.2}
        gap={10} color={C.black} />
    </AbsoluteFill>
  );
};
