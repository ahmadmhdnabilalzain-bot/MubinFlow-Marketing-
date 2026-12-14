// Fit a camera so a w x h box (world units) fills the viewport, and
// return the size of the viewport at z = 0.
import { MathUtils } from 'three';

export function fitCamera(camera, aspect, content, margin = 1.08) {
  const t = Math.tan(MathUtils.degToRad(camera.fov / 2));
  const dist = Math.max(content.h / 2 / t, content.w / 2 / (t * aspect));
  camera.aspect = aspect;
  camera.position.set(0, 0, dist * margin);
  camera.lookAt(0, 0, 0);
  camera.updateProjectionMatrix();
  const h = 2 * t * camera.position.z;
  return { w: h * aspect, h, dist: camera.position.z };
}

export const isPortrait = () => innerHeight > innerWidth * 1.1;
