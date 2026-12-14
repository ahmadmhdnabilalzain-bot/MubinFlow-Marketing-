// Demo scene: uses every module. Subject = an extruded crystal-glass
// glyph; a depth field of metal fragments; glass shards; a brushed-metal
// glyph at the last stop. To swap the subject, edit this file only.
import { useThree } from '@react-three/fiber';
import { useEffect } from 'react';
import { PALETTE } from '../config';
import { Lights } from '../lighting/Lights';
import { BrushedMetal } from '../materials/metal';
import { GlassMaterial } from '../materials/glass';
import { isReducedMotion } from '../motion/reduced';
import { Post } from '../post/Post';
import { useCameraRail } from '../scroll/useCameraRail';
import { useScrollClock } from '../scroll/useScrollClock';
import { FragmentField } from './FragmentField';
import { GlassShards } from './GlassShards';
import { GlyphSubject } from './GlyphSubject';

/** Reduced motion renders on demand: ask for a few settled frames. */
function StillFrames() {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    if (!isReducedMotion()) return;
    let n = 0;
    const id = setInterval(() => {
      invalidate();
      if (++n > 12) clearInterval(id);
    }, 150);
    return () => clearInterval(id);
  }, [invalidate]);
  return null;
}

export function Scene() {
  useScrollClock();
  useCameraRail();
  return (
    <>
      <color attach="background" args={[PALETTE.ink]} />
      <fogExp2 attach="fog" args={[PALETTE.ink, 0.022]} />
      <Lights />
      <GlyphSubject char="&" position={[0, 0, 0]} size={5.2}>
        <GlassMaterial preset="crystal" />
      </GlyphSubject>
      <FragmentField />
      <GlassShards />
      <GlyphSubject char="Q" position={[0, 0, -40]} size={4.6}>
        <BrushedMetal />
      </GlyphSubject>
      <Post />
      <StillFrames />
    </>
  );
}
