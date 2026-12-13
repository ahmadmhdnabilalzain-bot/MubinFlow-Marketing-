// The colour file, the type file and the tokens, from the decision.
import { hexToRgb, naiveCmyk, normHex } from "./colour";
import { clearUnit } from "./lockups";
import { fontRecord } from "./fonts";
import type { Identity } from "./types";

export const NO_TYPE = "interface type not chosen yet";

export const CMYK_NOTE = "CMYK values are a starting point for a " +
  "printer's proof, worked out without a print profile: never exact.";

export function colourFile(id: Identity) {
  return { note: CMYK_NOTE,
    colours: id.palette.map((c) => ({ id: c.id, name: c.name,
      role: c.role, hex: normHex(c.hex), rgb: hexToRgb(c.hex),
      cmyk: c.cmyk ?? naiveCmyk(c.hex),
      cmykSource: c.cmyk ? "given by the designer" : "naive conversion",
    })) };
}

const SCALE = [
  { role: "display", px: 48, leading: 1.1 },
  { role: "heading", px: 32, leading: 1.2 },
  { role: "body", px: 16, leading: 1.5 },
  { role: "caption", px: 13, leading: 1.4 },
];

function family(fontId: string) {
  const f = fontRecord(fontId);
  return { family: f.family, style: f.style, weight: f.weight,
    version: f.version, source: f.source, licence: f.licence };
}

// Arabic is set a little larger with more leading than the Latin.
export function typeFile(id: Identity) {
  const out: Record<string, unknown> = {
    note: "Sizes are screen pixels; leading is a multiple of size." };
  const t = id.type;
  if (!t) return { note: NO_TYPE };
  out.latin = { heading: family(t.latin.heading),
    body: family(t.latin.body), scale: SCALE };
  if (t.arabic) {
    out.arabic = { heading: family(t.arabic.heading),
      body: family(t.arabic.body), direction: "rtl",
      scale: SCALE.map((s) => ({ role: s.role,
        px: Math.round(s.px * 1.1), leading: +(s.leading + 0.3).toFixed(2) })),
    };
  }
  return out;
}

export function tokens(id: Identity) {
  const color: Record<string, string> = {};
  for (const c of id.palette) color[c.id] = normHex(c.hex);
  const t = id.type;
  const font: { latin?: string; arabic?: string } = t ? {
    latin: fontRecord(t.latin.body).family,
    ...(t.arabic ? { arabic: fontRecord(t.arabic.body).family } : {}) } :
    {};
  return { name: id.slug, color, font,
    ...(t ? {} : { note: NO_TYPE }),
    space: { x: clearUnit(id) / id.mark.grid },
    clearSpace: { multiple: id.clearSpace.multiple,
      unit: id.clearSpace.unit },
    minSize: id.minSize };
}

export function tokensCss(id: Identity): string {
  const t = tokens(id);
  const lines = Object.entries(t.color).map(
    ([k, v]) => `  --color-${k}: ${v};`);
  if (t.font.latin) {
    lines.push(`  --font-latin: "${t.font.latin}", sans-serif;`);
  } else lines.push(`  /* ${NO_TYPE} */`);
  if (t.font.arabic) {
    lines.push(`  --font-arabic: "${t.font.arabic}", sans-serif;`);
  }
  lines.push(`  --clear-space-x: ${t.space.x};`);
  return `/* ${id.name}: design tokens */\n:root {\n${lines.join("\n")}\n}\n`;
}
