// A damped spring (stiffness 100, damping 20: critically damped), stepped
// in small pieces so a late frame cannot throw it.

const STIFF = 100, DAMP = 20, PIECE = 8;

export interface Spring { x: number; v: number }

export function spring(s: Spring, goal: number, dtMs: number): number {
  for (let left = dtMs; left > 0; left -= PIECE) {
    const h = Math.min(PIECE, left) / 1000;
    s.v += (STIFF * (goal - s.x) - DAMP * s.v) * h;
    s.x += s.v * h;
  }
  return s.x;
}
