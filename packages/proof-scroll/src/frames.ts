// The hero frame sequence, drawn in code: a glass flacon whose stopper
// lifts while a ring of petals opens round it. Each frame is a small
// SVG, so 48 frames cost a few kilobytes and need no photography.
export const FRAMES = 48;
export const W = 1200;
export const H = 800;

const ease = (t: number): number => t * t * (3 - 2 * t);
const f = (n: number): string => n.toFixed(1);

function petals(t: number): string {
  const n = 14, open = ease(Math.max(0, (t - 0.25) / 0.75));
  const out: string[] = [];
  for (let k = 0; k < n; k++) {
    const a = (k / n) * Math.PI * 2 + t * 1.4;
    const r = 60 + open * (190 + (k % 3) * 38);
    const x = 600 + Math.cos(a) * r * 1.25;
    const y = 430 + Math.sin(a) * r * 0.62;
    const rot = (a * 180) / Math.PI + 90;
    const s = 0.4 + open * (0.8 + (k % 4) * 0.12);
    out.push(`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(14 * s)}" ` +
      `ry="${f(34 * s)}" transform="rotate(${f(rot)} ${f(x)} ${f(y)})" ` +
      `fill="url(#pt)" opacity="${f(0.15 + open * 0.75)}"/>`);
  }
  return out.join("");
}

export function frameSvg(i: number, n = FRAMES): string {
  const t = n <= 1 ? 0 : i / (n - 1);
  const lift = ease(Math.min(1, t * 1.6)) * 120;
  const glow = 0.25 + ease(t) * 0.55;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" ` +
    `height="${H}" viewBox="0 0 ${W} ${H}"><defs>` +
    `<radialGradient id="bg" cx="50%" cy="58%" r="70%">` +
    `<stop offset="0" stop-color="#5a2d36"/>` +
    `<stop offset="1" stop-color="#1b0f14"/></radialGradient>` +
    `<linearGradient id="gl" x1="0" x2="1"><stop offset="0" ` +
    `stop-color="#f4dcc4" stop-opacity=".5"/><stop offset=".5" ` +
    `stop-color="#fff7ee" stop-opacity=".12"/><stop offset="1" ` +
    `stop-color="#f4dcc4" stop-opacity=".45"/></linearGradient>` +
    `<linearGradient id="am" x1="0" y1="0" y2="1"><stop offset="0" ` +
    `stop-color="#e3a65b"/><stop offset="1" stop-color="#a5521f"/>` +
    `</linearGradient><radialGradient id="pt"><stop offset="0" ` +
    `stop-color="#f6c9b8"/><stop offset="1" stop-color="#c8646f"/>` +
    `</radialGradient><radialGradient id="hl"><stop offset="0" ` +
    `stop-color="#ffcf8a" stop-opacity="${f(glow)}"/><stop offset="1" ` +
    `stop-color="#ffcf8a" stop-opacity="0"/></radialGradient></defs>` +
    `<rect width="${W}" height="${H}" fill="url(#bg)"/>` +
    `<ellipse cx="600" cy="470" rx="${f(260 + t * 120)}" ` +
    `ry="${f(200 + t * 90)}" fill="url(#hl)"/>${petals(t)}` +
    `<rect x="520" y="300" width="160" height="300" rx="26" ` +
    `fill="url(#gl)" stroke="#f4dcc4" stroke-opacity=".6"/>` +
    `<rect x="536" y="${f(430 - t * 20)}" width="128" ` +
    `height="${f(154 + t * 20)}" rx="14" fill="url(#am)" ` +
    `opacity=".9"/><rect x="568" y="${f(250 - lift)}" width="64" ` +
    `height="58" rx="10" fill="#d9a85c"/><rect x="556" ` +
    `y="${f(296 - lift * 0.15)}" width="88" height="14" rx="5" ` +
    `fill="#f4dcc4" opacity=".85"/></svg>`;
}
