// Pictures drawn in the page for the proofs: a dusk street scene
// standing in for a photograph, and small test cards.

const mk = (w: number, h: number): [HTMLCanvasElement,
  CanvasRenderingContext2D] => {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  return [c, c.getContext("2d")!];
};

/** A repeatable pseudo-random run, so every capture is the same. */
function rng(seed: number): () => number {
  let s = seed;
  return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
}

/** Dusk over a glass-fronted street: sky, sun, towers, lit windows,
 * a road with light. 960 x 540. */
export function duskScene(): HTMLCanvasElement {
  const [c, x] = mk(960, 540);
  const sky = x.createLinearGradient(0, 0, 0, 380);
  sky.addColorStop(0, "#27406b"); sky.addColorStop(0.55, "#c9704a");
  sky.addColorStop(1, "#f2b66a");
  x.fillStyle = sky; x.fillRect(0, 0, 960, 540);
  const sun = x.createRadialGradient(660, 300, 4, 660, 300, 140);
  sun.addColorStop(0, "#fff3c4"); sun.addColorStop(1, "rgba(255,200,120,0)");
  x.fillStyle = sun; x.fillRect(480, 160, 360, 280);
  const r = rng(7);
  let left = -10;
  while (left < 960) {
    const w = 50 + r() * 70, h = 140 + r() * 210;
    x.fillStyle = `rgb(${24 + r() * 14},${30 + r() * 14},${48 + r() * 18})`;
    x.fillRect(left, 400 - h, w, h);
    for (let wy = 400 - h + 10; wy < 392; wy += 16)
      for (let wx = left + 6; wx < left + w - 8; wx += 12)
        if (r() > 0.55) { x.fillStyle = "rgba(255,214,140,.85)";
          x.fillRect(wx, wy, 6, 9); }
    left += w + 4;
  }
  x.fillStyle = "#1c1f2b"; x.fillRect(0, 400, 960, 140);
  x.fillStyle = "rgba(255,190,110,.55)"; x.fillRect(0, 400, 960, 6);
  for (let i = 0; i < 9; i++) { x.fillStyle = "rgba(255,225,170,.7)";
    x.fillRect(40 + i * 110, 470, 60, 6); }
  return c;
}

/** Four colours, one a quarter: shows any flip or mix-up of sides. */
export function quad(): HTMLCanvasElement {
  const [c, x] = mk(64, 64);
  for (const [px, py, col] of [[0, 0, "#ff0000"], [32, 0, "#00ff00"],
    [0, 32, "#0000ff"], [32, 32, "#ffff00"]] as const) {
    x.fillStyle = col; x.fillRect(px, py, 32, 32);
  }
  return c;
}

/** Left half opaque white, right half clear. */
export function halfMask(): HTMLCanvasElement {
  const [c, x] = mk(64, 64);
  x.fillStyle = "#ffffff"; x.fillRect(0, 0, 32, 64);
  return c;
}

/** Opaque black to white from left to right. */
export function ramp(): HTMLCanvasElement {
  const [c, x] = mk(64, 64);
  const g = x.createLinearGradient(0, 0, 64, 0);
  g.addColorStop(0, "#000000"); g.addColorStop(1, "#ffffff");
  x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  return c;
}

/** A soft round white spot on clear: a mask that vignettes. */
export function spot(): HTMLCanvasElement {
  const [c, x] = mk(256, 256);
  const g = x.createRadialGradient(128, 128, 10, 128, 128, 120);
  g.addColorStop(0, "#ffffff"); g.addColorStop(1, "rgba(255,255,255,0)");
  x.fillStyle = g; x.fillRect(0, 0, 256, 256);
  return c;
}

/** A moving picture: a short WebM drawn in the page (a bar crossing
 * a colour field), ready to play. */
export async function movie(): Promise<HTMLVideoElement> {
  const [c, x] = mk(64, 64);
  const rec = new MediaRecorder(c.captureStream(20),
    { mimeType: "video/webm" });
  const parts: Blob[] = [];
  rec.ondataavailable = (e) => parts.push(e.data);
  const done = new Promise<void>((ok) => { rec.onstop = () => ok(); });
  rec.start();
  for (let i = 0; i < 30; i++) {
    x.fillStyle = "#204080"; x.fillRect(0, 0, 64, 64);
    x.fillStyle = "#ffd000"; x.fillRect(i * 2, 0, 12, 64);
    await new Promise((r) => setTimeout(r, 50));
  }
  rec.stop();
  await done;
  const v = document.createElement("video");
  v.muted = true; v.loop = true;
  v.src = URL.createObjectURL(new Blob(parts, { type: "video/webm" }));
  await v.play();
  return v;
}

/** A canvas another renderer would draw: a white square that moves
 * right with time on a dark ground, repainted by `paint(t)`. */
export function pulse(size = 64): { canvas: HTMLCanvasElement;
  paint: (t: number) => void; paints: () => number } {
  const [c, x] = mk(size, size);
  let n = 0;
  const paint = (t: number) => {
    n++;
    x.fillStyle = "#101820"; x.fillRect(0, 0, size, size);
    x.fillStyle = "#ffffff";
    x.fillRect(4 + Math.round(t * 24), size / 4, size / 4, size / 2);
  };
  paint(0); n = 0;
  return { canvas: c, paint, paints: () => n };
}
