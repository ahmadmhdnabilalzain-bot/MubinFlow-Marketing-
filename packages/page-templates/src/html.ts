// Small helpers the blocks share: escaping, icons and code-drawn
// charts (inline SVG, no pictures, no network).
export const esc = (s: string): string => s.replace(/[&<>"']/g,
  (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;",
    "'": "&#39;" })[c] as string);

const PATHS: Record<string, string> = {
  bolt: "M13 2 4 14h7l-1 8 9-12h-7z",
  shield: "M12 2 4 5v6c0 5 3.5 9 8 11 4.5-2 8-6 8-11V5z",
  globe: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 0c3 3 3 17 0 20"
    + "M12 2c-3 3-3 17 0 20M2 12h20",
  chat: "M4 4h16v12H9l-5 4z",
  clock: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm0 4v5l3 2",
  star: "m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1"
    + "-4.4-4.3 6.1-.9z",
  box: "M3 7 12 3l9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10",
  pin: "M12 21s7-6 7-11a7 7 0 1 0-14 0c0 5 7 11 7 11zm0-8a3 3 0 1 0 0-6"
    + " 3 3 0 0 0 0 6z",
  check: "m5 12 5 5 9-10",
  arrow: "M5 12h14m-5-5 5 5-5 5",
  menu: "M4 7h16M4 12h16M4 17h16",
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm-8 9c0-4 4-6 8-6s8 2 8 6",
  home: "m3 11 9-8 9 8v9H3z",
  card: "M3 6h18v12H3zM3 10h18",
};

export function icon(name: string): string {
  const d = PATHS[name] ?? PATHS["star"];
  return `<svg class="mt-i" viewBox="0 0 24 24" aria-hidden="true">`
    + `<path d="${d}" fill="none" stroke="currentColor" `
    + `stroke-width="1.8" stroke-linecap="round" `
    + `stroke-linejoin="round"/></svg>`;
}

export const ICON_ORDER = ["bolt", "shield", "globe", "chat", "clock",
  "box", "pin", "card"];

/** A line chart from numbers, drawn as one path plus a soft area. */
export function sparkline(v: number[], w = 240, h = 64): string {
  const lo = Math.min(...v); const hi = Math.max(...v);
  const span = hi - lo || 1;
  const pts = v.map((n, i) => [Math.round(i * w / (v.length - 1)),
    Math.round(h - 4 - (n - lo) / span * (h - 8))] as const);
  const line = pts.map(([x, y], i) => `${i ? "L" : "M"}${x} ${y}`)
    .join("");
  return `<svg class="mt-spark" viewBox="0 0 ${w} ${h}" `
    + `preserveAspectRatio="none" aria-hidden="true">`
    + `<path d="${line}L${w} ${h}L0 ${h}z" class="mt-area"/>`
    + `<path d="${line}" class="mt-line"/></svg>`;
}

/** Vertical bars scaled to the largest value. */
export function bars(v: number[], labels: string[]): string {
  const hi = Math.max(...v) || 1;
  return `<div class="mt-bars" role="img" aria-label="${
    esc(labels.join(", "))}">${v.map((n, i) => `<span style="`
    + `--h:${Math.round(n / hi * 100)}%"><i></i>`
    + `<b>${esc(labels[i] ?? "")}</b></span>`).join("")}</div>`;
}

/** A ring showing a share (0..100). */
export function donut(pct: number, text: string): string {
  const c = 2 * Math.PI * 40;
  const on = Math.round(c * Math.min(100, Math.max(0, pct)) / 100);
  return `<svg class="mt-donut" viewBox="0 0 100 100" role="img" `
    + `aria-label="${esc(text)}"><circle cx="50" cy="50" r="40" `
    + `class="mt-ring"/><circle cx="50" cy="50" r="40" class="mt-arc" `
    + `stroke-dasharray="${on} ${Math.round(c)}" `
    + `transform="rotate(-90 50 50)"/><text x="50" y="56" `
    + `text-anchor="middle">${esc(text)}</text></svg>`;
}

/** The same numbers every time: a gentle rising series. */
export function series(n: number, seed: number): number[] {
  const out: number[] = [];
  for (let i = 0; i < n; i++) {
    out.push(40 + i * 4 + Math.round(18 * Math.sin(i * 0.9 + seed)));
  }
  return out;
}

/** A line chart with gridlines, a labelled x axis and an end dot. */
export function lineChart(v: number[], labels: string[]): string {
  const w = 640; const h = 220; const L = 8; const B = 28;
  const lo = Math.min(...v); const hi = Math.max(...v);
  const span = hi - lo || 1;
  const x = (i: number) => Math.round(L + i * (w - L - 8) / (v.length - 1));
  const y = (n: number) => Math.round(12 + (hi - n) / span * (h - B - 24));
  const grid = [0, 1, 2, 3].map((k) => {
    const gy = Math.round(12 + k * (h - B - 24) / 3);
    return `<line x1="${L}" x2="${w - 8}" y1="${gy}" y2="${gy}" `
      + `class="mt-grid-line"/>`;
  }).join("");
  const pts = v.map((n, i) => `${i ? "L" : "M"}${x(i)} ${y(n)}`).join("");
  const step = Math.max(1, Math.floor(v.length / labels.length));
  const ticks = labels.map((t, i) => `<text x="${x(Math.min(v.length - 1,
    i * step))}" y="${h - 8}" class="mt-tick-t">${esc(t)}</text>`).join("");
  const last = v.length - 1;
  return `<svg class="mt-lc" viewBox="0 0 ${w} ${h}" role="img" `
    + `aria-label="${esc(labels.join(", "))}">${grid}`
    + `<path d="${pts}L${x(last)} ${h - B}L${x(0)} ${h - B}z" `
    + `class="mt-area"/><path d="${pts}" class="mt-line"/>`
    + `<circle cx="${x(last)}" cy="${y(v[last] ?? 0)}" r="5" `
    + `class="mt-dot"/>${ticks}</svg>`;
}
