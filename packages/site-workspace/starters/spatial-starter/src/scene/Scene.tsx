// Demo scene: the camera rail, lights and post. Subject = one supplied
// 3D model at the first and the last stop. No object is built from
// shapes. To swap the subject, edit ModelSubject.tsx.
import { useThree } from '@react-three/fiber';
import { useEffect } from 'react';
import { PALETTE } from '../config';
import { Lights } from '../lighting/Lights';
import { isReducedMotion } from '../motion/reduced';
import { Post } from '../post/Post';
import { useCameraRail } from '../scroll/useCameraRail';
import { useScrollClock } from '../scroll/useScrollClock';
import { ModelSubject } from './ModelSubject';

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
      <ModelSubject position={[0, 0, 0]} size={2.4} />
      <ModelSubject position={[0, 0, -40]} size={2.2} />
      <Post />
      <StillFrames />
    </>
  );
}
