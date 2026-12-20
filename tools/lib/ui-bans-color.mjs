// Colour parsing for the UI-ban checks (LEDGER 4sd, 4se, 4sf, 4sh).
const COLOUR = new RegExp('#([0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{4}'
  + '|[0-9a-f]{3})\\b|(rgba?|hsla?)\\(([^)]*)\\)', 'gi');

function channel(v) {
  const n = parseFloat(v);
  return /%$/.test(v) ? Math.round(n * 2.55) : n;
}

function fromHex(h) {
  const x = h.length < 5 ? [...h].map((c) => c + c).join('') : h;
  const a = x.length === 8 ? parseInt(x.slice(6), 16) / 255 : 1;
  return { r: parseInt(x.slice(0, 2), 16), g: parseInt(x.slice(2, 4), 16),
    b: parseInt(x.slice(4, 6), 16), a };
}

function fromHsl(p) {
  const h = (parseFloat(p[0]) % 360 + 360) % 360;
  const s = parseFloat(p[1]) / 100;
  const l = parseFloat(p[2]) / 100;
  const k = (n) => (n + h / 30) % 12;
  const f = (n) => l - s * Math.min(l, 1 - l)
    * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1));
  const a = p[3] === undefined ? 1 : alpha(p[3]);
  return { r: f(0) * 255, g: f(8) * 255, b: f(4) * 255, a };
}

function alpha(v) {
  return /%$/.test(v) ? parseFloat(v) / 100 : parseFloat(v);
}

export function parseColors(text) {
  const out = [];
  for (const m of text.matchAll(COLOUR)) {
    if (m[1]) { out.push(fromHex(m[1])); continue; }
    const p = m[3].split(/[\s,/]+/).filter(Boolean);
    if (p.length < 3 || p.slice(0, 3).some((v) => !/^[\d.+-]/.test(v))) {
      continue;
    }
    if (m[2].startsWith('hsl')) out.push(fromHsl(p));
    else {
      out.push({ r: channel(p[0]), g: channel(p[1]), b: channel(p[2]),
        a: p[3] === undefined ? 1 : alpha(p[3]) });
    }
  }
  return out;
}

export function toHsl({ r, g, b }) {
  const [R, G, B] = [r / 255, g / 255, b / 255];
  const max = Math.max(R, G, B);
  const min = Math.min(R, G, B);
  const l = (max + min) / 2;
  const d = max - min;
  if (d === 0) return { h: 0, s: 0, l };
  const s = d / (1 - Math.abs(2 * l - 1));
  let h;
  if (max === R) h = ((G - B) / d) % 6;
  else if (max === G) h = (B - R) / d + 2;
  else h = (R - G) / d + 4;
  return { h: (h * 60 + 360) % 360, s, l };
}

export const isPureBlack = (c) => c.r < 1 && c.g < 1 && c.b < 1;

// The void band (4sh item 44): #070709 to #0D0D11. #08080A is the void.
export function inVoidBand(c) {
  return c.r >= 7 && c.r <= 13 && c.g >= 7 && c.g <= 13
    && c.b >= 9 && c.b <= 17;
}

export const isDark = (c) => c.r <= 20 && c.g <= 20 && c.b <= 24;
