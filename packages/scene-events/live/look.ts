// One look for the whole proof: a gold ring with a faceted stone, drawn
// from named parameters and a frame number. Every event binds to these
// same parameters, so the frames show the event and not the picture.
export type Params = Record<string, number>;

export const REST: Params = { opacity: 1, scale: 1, glow: 0.2, turn: 0,
  shiftX: 0, shiftY: 0 };

const GOLD = "#f5d28a";

function halo(c: CanvasRenderingContext2D, p: Params): void {
  const g = c.createRadialGradient(0, 0, 10, 0, 0, 120 * p["scale"]!);
  g.addColorStop(0, `rgba(245,210,138,${0.6 * p["glow"]!})`);
  g.addColorStop(1, "rgba(245,210,138,0)");
  c.fillStyle = g;
  c.fillRect(-160, -120, 320, 240);
}

function stone(c: CanvasRenderingContext2D, frame: number,
  frames: number): void {
  c.fillStyle = "#cfe9ff";
  c.beginPath();
  c.moveTo(-16, -66); c.lineTo(16, -66); c.lineTo(26, -82);
  c.lineTo(0, -104); c.lineTo(-26, -82); c.closePath(); c.fill();
  const a = (frame / frames) * Math.PI * 2;
  c.fillStyle = "rgba(255,255,255,0.9)";
  c.beginPath();
  c.moveTo(Math.cos(a) * 18, -85 + Math.sin(a) * 12);
  c.lineTo(Math.cos(a + 2.1) * 14, -85 + Math.sin(a + 2.1) * 9);
  c.lineTo(Math.cos(a + 4.2) * 14, -85 + Math.sin(a + 4.2) * 9);
  c.closePath(); c.fill();
}

export function drawLook(c: CanvasRenderingContext2D, raw: Params,
  frame: number, frames: number, caption: string): void {
  const p = { ...REST, ...raw };
  const w = c.canvas.width, h = c.canvas.height;
  c.clearRect(0, 0, w, h);
  c.save();
  c.globalAlpha = Math.max(0, Math.min(1, p["opacity"]!));
  c.translate(w / 2 + p["shiftX"]!, h / 2 + 8 + p["shiftY"]!);
  halo(c, p);
  c.rotate((p["turn"]! * Math.PI) / 180);
  c.scale(p["scale"]!, p["scale"]!);
  c.strokeStyle = GOLD; c.lineWidth = 14;
  c.beginPath(); c.arc(0, 0, 58, 0, Math.PI * 2); c.stroke();
  stone(c, frame, frames);
  c.restore();
  c.fillStyle = "#9a9aa8"; c.font = "11px sans-serif";
  c.fillText(caption, 8, h - 8);
}
