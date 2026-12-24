// Demo scene: the camera rail, lights, materials and post. Subject = an
// extruded crystal-glass letter, and a brushed-metal letter at the last
// stop. No object is built from shapes: add a supplied model or the
// order's pictures. To swap the subject, edit this file only.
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
      <fogExp2 attach="fog" args={[PALETTE.ink, 0.03]} />
      <Lights />
      <GlyphSubject char="&" position={[0, 0, 0]} size={5.2}>
        <GlassMaterial preset="crystal" />
      </GlyphSubject>
      <GlyphSubject char="Q" position={[0, 0, -40]} size={4.6}>
        <BrushedMetal />
      </GlyphSubject>
      <Post />
      <StillFrames />
    </>
  );
}
