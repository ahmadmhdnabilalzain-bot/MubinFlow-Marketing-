// Small mono read-out: proves what the camera and focus plane are doing.
import { FOCUS_Z } from './layers';

export function Hud({ p, z, dof }: { p: number; z: number; dof: boolean }) {
  const focus = FOCUS_Z.from + (FOCUS_Z.to - FOCUS_Z.from) * p;
  return (
    <div className="hud mono" aria-hidden="true">
      <span>cam z {z.toFixed(2)}</span>
      <span>{dof ? `focus z ${focus.toFixed(1)}` : 'focus off (phone)'}</span>
    </div>
  );
}
