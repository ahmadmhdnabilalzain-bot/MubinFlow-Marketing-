// The printed label and the kraft paper, painted on canvases in code.
// No image file is shipped: the texture is drawn when the page loads.
import { C } from "./palette";

export interface LabelText { brand: string; line: string; rtl: boolean;
  face: string; faceBody: string }

export function paintLabel(doc: Document, t: LabelText): HTMLCanvasElement {
  const c = doc.createElement("canvas");
  c.width = 512; c.height = 560;
  const g = c.getContext("2d")!;
  g.fillStyle = C.cream; g.fillRect(0, 0, 512, 560);
  g.fillStyle = C.ember; g.fillRect(0, 0, 512, 64);
  g.fillStyle = C.ink;
  g.textAlign = "center"; g.direction = t.rtl ? "rtl" : "ltr";
  g.font = `700 76px ${t.face}, serif`;
  g.fillText(t.brand, 256, 250, 440);
  g.font = `500 28px ${t.faceBody}, sans-serif`;
  g.fillText(t.line, 256, 320, 440);
  g.strokeStyle = C.ink; g.lineWidth = 3;
  g.beginPath(); g.moveTo(96, 372); g.lineTo(416, 372); g.stroke();
  for (let i = 0; i < 5; i++) {
    g.beginPath();
    g.arc(176 + i * 40, 430, 12, 0, Math.PI * 2);
    if (i < 3) { g.fillStyle = C.emberDeep; g.fill(); } else g.stroke();
  }
  g.fillStyle = C.ghafDeep;
  g.fillRect(96, 480, 320, 10);
  return c;
}

// Paper fibre: pale and dark flecks on kraft, tiled by the material.
export function paintKraft(doc: Document): HTMLCanvasElement {
  const c = doc.createElement("canvas");
  c.width = 256; c.height = 256;
  const g = c.getContext("2d")!;
  g.fillStyle = C.kraft; g.fillRect(0, 0, 256, 256);
  let s = 7;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 1800; i++) {
    g.globalAlpha = 0.05 + rnd() * 0.09;
    g.fillStyle = rnd() > 0.5 ? "#fff3dc" : "#5a3d22";
    const x = rnd() * 256, y = rnd() * 256;
    g.fillRect(x, y, 1 + rnd() * 6, 1);
  }
  return c;
}

// A soft contact shadow under the bag.
export function paintShadow(doc: Document): HTMLCanvasElement {
  const c = doc.createElement("canvas");
  c.width = 128; c.height = 128;
  const g = c.getContext("2d")!;
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, "rgba(0,0,0,.6)");
  r.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  return c;
}
