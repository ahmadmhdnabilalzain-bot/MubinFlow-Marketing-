// Camera rig: scroll dollies the camera in, the pointer orbits it a
// little. Both are damped so the motion eases instead of snapping.
import { useFrame } from '@react-three/fiber';
import { MathUtils } from 'three';
import { END_Z, REST_Z } from './layers';

const { damp } = MathUtils;
const smooth = (t: number) => t * t * (3 - 2 * t);

export function scrollProgress(el: HTMLElement | null): number {
  if (!el) return 0;
  const r = el.getBoundingClientRect();
  const span = r.height - innerHeight;
  return span > 0 ? MathUtils.clamp(-r.top / span, 0, 1) : 0;
}

export interface RigProps {
  section: string; // id of the tall scroll section
  pointer: boolean; // false on touch: scroll-only depth
  onProgress?: (p: number, z: number) => void;
}

export function Rig({ section, pointer, onProgress }: RigProps) {
  useFrame(({ camera, pointer: m }, dt) => {
    const p = scrollProgress(document.getElementById(section));
    const z = REST_Z + (END_Z - REST_Z) * smooth(p);
    camera.position.z = damp(camera.position.z, z, 5, dt);
    const tx = pointer ? m.x * 0.55 : 0;
    const ty = pointer ? m.y * 0.3 + 0.2 : 0.2;
    camera.position.x = damp(camera.position.x, tx, 4, dt);
    camera.position.y = damp(camera.position.y, ty, 4, dt);
    camera.lookAt(0, 0, -20);
    onProgress?.(p, camera.position.z);
  });
  return null;
}
