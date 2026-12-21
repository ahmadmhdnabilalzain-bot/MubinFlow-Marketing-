// Pictures drawn in the page for the tests and the proof: small test
// cards, and a dusk street scene standing in for a photograph.
type Ctx = CanvasRenderingContext2D;
const mk = (w: number, h: number): [HTMLCanvasElement, Ctx] => {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  return [c, c.getContext("2d")!];
};

/** A repeatable pseudo-random run, so every capture is the same. */
function rng(seed: number): () => number {
  let s = seed;
  return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
}

/** A dot on a dark field, at (x, y) as fractions of the size. */
export function dot(w: number, h: number, x = .5, y = .5, r = 2,
  bg = "#141414", fg = "#ffffff"): HTMLCanvasElement {
  const [c, g] = mk(w, h);
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  g.fillStyle = fg; g.beginPath();
  g.arc(w * x, h * y, r, 0, 7); g.fill();
  return c;
}

/** Black left half, white right half. */
export function edge(w: number, h: number): HTMLCanvasElement {
  const [c, g] = mk(w, h);
  g.fillStyle = "#000"; g.fillRect(0, 0, w, h);
  g.fillStyle = "#fff"; g.fillRect(w / 2, 0, w / 2, h);
  return c;
}

/** Vertical black and white stripes, `period` pixels across. */
export function stripes(w: number, h: number, period = 8):
HTMLCanvasElement {
  const [c, g] = mk(w, h);
  g.fillStyle = "#000"; g.fillRect(0, 0, w, h);
  g.fillStyle = "#fff";
  for (let x = 0; x < w; x += period) g.fillRect(x, 0, period / 2, h);
  return c;
}

/** A white square on a clear layer (alpha 0 around it). */
export function clearSquare(w: number, h: number): HTMLCanvasElement {
  const [c, g] = mk(w, h);
  g.fillStyle = "#fff";
  g.fillRect(w * .35, h * .35, w * .3, h * .3);
  return c;
}

/** Dusk over a glass-fronted street, drawn for any size: sky, sun,
 * towers with lit windows, a road with lights. */
export function photo(w: number, h: number): HTMLCanvasElement {
  const [c, g] = mk(w, h);
  const hz = h * .72, u = Math.min(w, h) / 540;
  const sky = g.createLinearGradient(0, 0, 0, hz);
  sky.addColorStop(0, "#27406b"); sky.addColorStop(.55, "#c9704a");
  sky.addColorStop(1, "#f2b66a");
  g.fillStyle = sky; g.fillRect(0, 0, w, h);
  const sx = w * .68, sy = hz * .74;
  const sun = g.createRadialGradient(sx, sy, 4 * u, sx, sy, 150 * u);
  sun.addColorStop(0, "#fffbe6"); sun.addColorStop(1, "rgba(255,200,120,0)");
  g.fillStyle = sun; g.fillRect(0, 0, w, h);
  towers(g, w, hz, u);
  g.fillStyle = "#1c1f2b"; g.fillRect(0, hz, w, h - hz);
  lights(g, w, h, hz, u);
  return c;
}

function towers(g: Ctx, w: number, hz: number, u: number): void {
  const r = rng(7);
  for (let x = -10 * u; x < w;) {
    const bw = (50 + r() * 70) * u, bh = (140 + r() * 210) * u * hz / 400;
    g.fillStyle = `rgb(${24 + r() * 14},${30 + r() * 14},${48 + r() * 18})`;
    g.fillRect(x, hz - bh, bw, bh);
    for (let y = hz - bh + 10 * u; y < hz - 8 * u; y += 16 * u)
      for (let wx = x + 6 * u; wx < x + bw - 8 * u; wx += 12 * u)
        if (r() > .55) { g.fillStyle = "rgba(255,226,160,.95)";
          g.fillRect(wx, y, 6 * u, 9 * u); }
    x += bw + 4 * u;
  }
}

function lights(g: Ctx, w: number, h: number, hz: number, u: number): void {
  g.fillStyle = "rgba(255,190,110,.6)"; g.fillRect(0, hz, w, 6 * u);
  for (let x = 40 * u; x < w; x += 110 * u) {
    g.fillStyle = "rgba(255,236,190,.95)";
    g.fillRect(x, hz + (h - hz) * .35, 60 * u, 6 * u);
    g.beginPath(); g.arc(x + 30 * u, hz - 30 * u, 5 * u, 0, 7); g.fill();
  }
}
