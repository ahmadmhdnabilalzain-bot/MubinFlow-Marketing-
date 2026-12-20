// The pictures the solids sit over in the live run and the tests: a
// flat page, hard stripes (so refraction is easy to see), and a page
// like a real landing page for a Dubai property firm.
export type BackdropKind = "plain" | "stripes" | "page" | "magenta";

export function backdrop(kind: BackdropKind, w: number,
  h: number): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const x = c.getContext("2d")!;
  if (kind === "plain") { x.fillStyle = "#f4f6f8"; x.fillRect(0, 0, w, h); }
  else if (kind === "magenta") {
    x.fillStyle = "#ff00ff"; x.fillRect(0, 0, w, h);
  } else if (kind === "stripes") stripes(x, w, h);
  else landing(x, w, h);
  return c;
}

function stripes(x: CanvasRenderingContext2D, w: number, h: number) {
  const n = Math.max(4, Math.round(w / 8));
  for (let i = 0; i < n; i++) {
    x.fillStyle = i % 2 ? "#10151c" : "#f4f6f8";
    x.fillRect(Math.round(i * w / n), 0, Math.ceil(w / n), h);
  }
}

function landing(x: CanvasRenderingContext2D, w: number, h: number) {
  const g = x.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, "#dbe3ff"); g.addColorStop(1, "#f4f6f8");
  x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.strokeStyle = "rgba(16,21,28,.12)"; x.lineWidth = Math.max(1, w / 300);
  for (let i = 1; i < 12; i++) {
    x.beginPath(); x.moveTo(0, h * i / 12); x.lineTo(w, h * i / 12);
    x.stroke();
  }
  x.fillStyle = "#10151c";
  x.font = `700 ${Math.round(w * 0.1)}px sans-serif`;
  x.textBaseline = "top";
  const lines = ["Marina", "View", "Residences"];
  lines.forEach((t, i) => x.fillText(t, w * 0.07,
    h * 0.08 + i * w * 0.115));
  x.font = `500 ${Math.round(w * 0.04)}px sans-serif`;
  x.fillText("Dubai Marina, United Arab Emirates", w * 0.07, h * 0.58);
  x.fillStyle = "#2b3fff";
  x.fillRect(w * 0.07, h * 0.66, w * 0.5, h * 0.06);
  x.fillStyle = "#f4f6f8";
  x.font = `600 ${Math.round(w * 0.045)}px sans-serif`;
  x.fillText("Book a viewing", w * 0.1, h * 0.675);
  x.fillStyle = "#f7c948";
  x.fillRect(0, h * 0.9, w, h * 0.1);
}
