// A design of our own to put on a mockup when none is given: a
// calm dashboard screen drawn in code, in the MubinFlow palette.
// Also reads any picture the caller hands over.

/** Draws the sample design at `aspect` (width over height). */
export function marketingSampleDesign(aspect: number, px = 1024):
  HTMLCanvasElement {
  const w = aspect >= 1 ? px : Math.round(px * aspect);
  const h = aspect >= 1 ? Math.round(px / aspect) : px;
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const x = c.getContext("2d")!;
  const g = x.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, "#14204f"); g.addColorStop(1, "#2b3fff");
  x.fillStyle = g; x.fillRect(0, 0, w, h);
  const u = Math.min(w, h) / 100;
  x.fillStyle = "rgba(255,255,255,0.10)";
  x.beginPath(); x.arc(w * 0.82, h * 0.18, 30 * u, 0, 7); x.fill();
  x.fillStyle = "#ffffff";
  x.font = `700 ${9 * u}px system-ui, sans-serif`;
  x.fillText("MubinFlow", 8 * u, 16 * u);
  x.font = `400 ${4.2 * u}px system-ui, sans-serif`;
  x.fillStyle = "rgba(255,255,255,0.72)";
  x.fillText("Marketing, run for you", 8 * u, 23 * u);
  card(x, 8 * u, 32 * u, w - 16 * u, 22 * u, u, "Leads this week", "128");
  card(x, 8 * u, 58 * u, (w - 20 * u) / 2, 20 * u, u, "Reach", "41.2k");
  card(x, 12 * u + (w - 20 * u) / 2, 58 * u, (w - 20 * u) / 2, 20 * u, u,
    "Bookings", "36");
  bars(x, 8 * u, h - 14 * u, w - 16 * u, 8 * u);
  return c;
}

function card(x: CanvasRenderingContext2D, px: number, py: number,
  w: number, h: number, u: number, label: string, value: string) {
  x.fillStyle = "rgba(255,255,255,0.14)";
  x.beginPath(); x.roundRect(px, py, w, h, 2.4 * u); x.fill();
  x.fillStyle = "rgba(255,255,255,0.7)";
  x.font = `400 ${3.4 * u}px system-ui, sans-serif`;
  x.fillText(label, px + 3 * u, py + 6.5 * u);
  x.fillStyle = "#ffffff";
  x.font = `700 ${8 * u}px system-ui, sans-serif`;
  x.fillText(value, px + 3 * u, py + h - 4 * u);
}

function bars(x: CanvasRenderingContext2D, px: number, py: number,
  w: number, h: number) {
  const n = 12, bw = w / n;
  for (let i = 0; i < n; i++) {
    const k = 0.35 + 0.65 * Math.abs(Math.sin(i * 1.7 + 0.6));
    x.fillStyle = i === 8 ? "#ffd166" : "rgba(255,255,255,0.55)";
    x.fillRect(px + i * bw + bw * 0.15, py - h * k, bw * 0.7, h * k);
  }
}

/** A picture handed over (a data URL or an address) as a canvas. */
export function marketingLoadDesign(src: string): Promise<HTMLCanvasElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = img.naturalWidth; c.height = img.naturalHeight;
      c.getContext("2d")!.drawImage(img, 0, 0);
      resolve(c);
    };
    img.onerror = () => reject(new Error("mockup-studio: design unreadable"));
    img.src = src;
  });
}
