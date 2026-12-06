import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, lerp, prog, easeOut, linear} from '../theme';
import {Bag, Box} from '../props';

// Shot 3: the bag drops into the box, the lid shuts, tape, launch.
export const S3: React.FC<{f: number}> = ({f}) => {
  const bag = prog(f, 0, 16, easeOut);
  const lid = prog(f, 13, 27, easeOut);
  const tape = prog(f, 24, 36, linear);
  const go = prog(f, 33, 44, easeOut);
  const bagY = lerp(-460, 40, bag);
  const x = 540;
  const y = lerp(880, 420, go);
  const s = lerp(1.3, 0.6, go);
  return (
    <AbsoluteFill style={{background: C.cream}}>
      <svg width="1080" height="1920" style={{position: 'absolute'}}>
        <g transform={`translate(${x} ${y}) scale(${s})`}>
          <Box lid={lid} tape={tape} sticker={tape}>
            <g transform={`translate(0 ${bagY})`}
              opacity={lid < 0.97 ? 1 : 0}>
              <g transform="scale(0.72)"><Bag /></g>
            </g>
          </Box>
        </g>
      </svg>
    </AbsoluteFill>
  );
};
