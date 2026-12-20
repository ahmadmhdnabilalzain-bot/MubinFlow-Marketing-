// One frame of the sim on a 2D canvas: all particles as one filled path.
import type { ParticleSim } from "./sim";

export interface DrawStyle {
  colour: string; size: number;    // size is the dot radius in px
  dpr: number; width: number; height: number;
}

export function drawForm(ctx: CanvasRenderingContext2D, sim: ParticleSim,
  s: DrawStyle): void {
  ctx.setTransform(s.dpr, 0, 0, s.dpr, 0, 0);
  ctx.clearRect(0, 0, s.width, s.height);
  ctx.fillStyle = s.colour;
  ctx.beginPath();
  for (let i = 0; i < sim.n; i++) {
    const x = sim.x[i]!, y = sim.y[i]!;
    ctx.moveTo(x + s.size, y);
    ctx.arc(x, y, s.size, 0, Math.PI * 2);
  }
  ctx.fill();
}
