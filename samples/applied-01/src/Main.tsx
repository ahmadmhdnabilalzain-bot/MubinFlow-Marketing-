import React from 'react';
import {Sequence, useCurrentFrame} from 'remotion';
import {C, SHOT} from './theme';
import {loadFonts} from './fonts';
import {Mark} from './shapes';
import {S1} from './scenes/S1';
import {S2} from './scenes/S2';
import {S3} from './scenes/S3';
import {S4} from './scenes/S4';
import {S5} from './scenes/S5';
import {S6} from './scenes/S6';

loadFonts();

const shot = (
  [a, b]: readonly [number, number], f: number, node: React.ReactNode,
) => (f >= a && f < b ? node : null);

// The compact mark sits at the top left of the safe zone in shots 1 to 5.
const Bug: React.FC<{f: number}> = ({f}) => {
  const color = f >= 60 && f < 150 ? C.cream
    : f >= 195 && f < 270 ? C.cream : C.black;
  return (
    <div style={{position: 'absolute', left: 72, top: 285}}>
      <Mark size={84} color={color} />
    </div>
  );
};

export const Main: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <div style={{width: 1080, height: 1920, position: 'relative',
      overflow: 'hidden'}}>
      {shot(SHOT.s1, f, <S1 f={f - SHOT.s1[0]} />)}
      {shot(SHOT.s2, f, <S2 f={f - SHOT.s2[0] + 60} />)}
      {shot(SHOT.s3, f, <S3 f={f - SHOT.s3[0]} />)}
      {shot(SHOT.s4, f, <S4 f={f - SHOT.s4[0]} />)}
      {shot(SHOT.s5, f, <S5 f={f - SHOT.s5[0]} />)}
      {shot(SHOT.s6, f, <S6 f={f - SHOT.s6[0]} />)}
      {f < SHOT.s6[0] ? <Bug f={f} /> : null}
    </div>
  );
};
export {Sequence};
