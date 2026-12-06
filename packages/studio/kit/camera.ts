// A camera for a scene: position and zoom each follow a spring to
// every new target. Zoom is carried in its logarithm, so a push from
// 1x to 4x and a pull from 4x to 1x take the same visual pace, and a
// half-way point is 2x, not 2.5x. A pure function of time.
import { springValue } from '../src/core';

export interface CamState {
  x: number;
  y: number;
  zoom: number;
}

export interface CamMove {
  /** Seconds at which the move starts. */
  at: number;
  /** Fields left out stay where they were. */
  to: Partial<CamState>;
  /** Spring speed (rad/s) and damping ratio; the skills' w and z. */
  w?: number;
  z?: number;
}

export interface View {
  w: number;
  h: number;
}

export interface Camera {
  at(t: number): CamState;
  /** CSS transform that puts the camera's point at the view centre. */
  transform(t: number, view: View): string;
  /** Sets transform and its origin on an element. */
  apply(el: HTMLElement, t: number, view: View): void;
}

const wz = (m: CamMove) => ({ w: m.w ?? 10, z: m.z ?? 0.95 });

/** Spring step response with the skills' (w, z) parameters. */
export const stepResponse = (t: number, w: number, z: number): number =>
  (t <= 0 ? 0 : springValue({ stiffness: w * w, damping: 2 * z * w }, t));

export function camera(start: CamState, moves: CamMove[]): Camera {
  if (!(start.zoom > 0)) throw new RangeError('camera: zoom above 0');
  const list = [...moves].sort((a, b) => a.at - b.at);
  const at = (t: number): CamState => {
    let x = start.x;
    let y = start.y;
    let lz = Math.log(start.zoom);
    let px = x;
    let py = y;
    let pz = lz;
    for (const m of list) {
      const p = stepResponse(t - m.at, wz(m).w, wz(m).z);
      const nx = m.to.x ?? px;
      const ny = m.to.y ?? py;
      const nz = m.to.zoom === undefined ? pz : Math.log(m.to.zoom);
      x += (nx - px) * p;
      y += (ny - py) * p;
      lz += (nz - pz) * p;
      px = nx;
      py = ny;
      pz = nz;
    }
    return { x, y, zoom: Math.exp(lz) };
  };
  const transform = (t: number, v: View): string => {
    const c = at(t);
    return `translate(${v.w / 2}px,${v.h / 2}px) scale(${c.zoom}) `
      + `translate(${-c.x}px,${-c.y}px)`;
  };
  const apply = (el: HTMLElement, t: number, v: View): void => {
    el.style.transformOrigin = '0 0';
    el.style.transform = transform(t, v);
  };
  return { at, transform, apply };
}
