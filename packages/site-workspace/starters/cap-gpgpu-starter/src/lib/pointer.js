// Pointer on a plane (z = 0 by default), plus an autopilot so the
// scene is alive on phones and in stills (no hover there).
import { Raycaster, Plane, Vector2, Vector3 } from 'three';

export function makePointer(canvas, camera) {
  const ray = new Raycaster();
  const plane0 = new Plane(new Vector3(0, 0, 1), 0);
  const ndc = new Vector2();
  const world = new Vector3(0, 0, 0);
  const vel = new Vector3();
  const prev = new Vector3();
  const s = { world, vel, active: false, auto: true, idle: 0, plane: null,
    path: null };
  const aimNdc = (nx, ny) => {
    ndc.set(nx, ny);
    ray.setFromCamera(ndc, camera);
    ray.ray.intersectPlane(s.plane || plane0, world);
  };
  const aim = (x, y) => {
    const r = canvas.getBoundingClientRect();
    aimNdc(((x - r.left) / r.width) * 2 - 1,
      -((y - r.top) / r.height) * 2 + 1);
  };
  addEventListener('pointermove', (e) => {
    s.active = true; s.auto = false; s.idle = 0; aim(e.clientX, e.clientY);
  }, { passive: true });
  s.place = (nx, ny) => { aimNdc(nx, ny); prev.copy(world); };
  s.update = (dt, t) => {
    s.idle += dt;
    if (s.idle > 4 || (!s.active && !s.auto)) s.auto = true;
    if (s.auto) {
      const [nx, ny] = s.path ? s.path(t)
        : [Math.sin(t * 0.7) * 0.5, Math.cos(t * 0.9) * 0.3];
      aimNdc(nx, ny);
    }
    vel.copy(world).sub(prev).divideScalar(Math.max(dt, 1e-3));
    prev.copy(world);
  };
  return s;
}
