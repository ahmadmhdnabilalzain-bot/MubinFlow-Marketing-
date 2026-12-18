// Words in a logo are outlined, never typed, so the svg that a client
// copies shows the same letters on every machine. The faces are open
// (SIL OFL 1.1); each file has its licence beside it in fonts/.
import * as fontkit from "fontkit";
import path from "node:path";
import { n } from "./kit";
import type { MarketingFont } from "./types";

const DIR = path.resolve(import.meta.dirname, "..", "fonts");
const BRAND = path.resolve(import.meta.dirname, "..", "..", "brand-kit",
  "fonts");

export const MARKETING_FONT_FILES: Record<MarketingFont, string> = {
  inter: path.join(BRAND, "Inter-Bold.otf"),
  poppins: path.join(DIR, "Poppins-Bold.ttf"),
  "dm-serif": path.join(DIR, "DMSerifDisplay-Regular.ttf"),
  abril: path.join(DIR, "AbrilFatface-Regular.ttf"),
  bebas: path.join(DIR, "BebasNeue-Regular.ttf"),
  archivo: path.join(DIR, "ArchivoBlack-Regular.ttf"),
  script: path.join(DIR, "GreatVibes-Regular.ttf"),
  blackletter: path.join(DIR, "PirataOne-Regular.ttf"),
};

const open = new Map<MarketingFont, fontkit.Font>();
function face(id: MarketingFont): fontkit.Font {
  let f = open.get(id);
  if (!f) {
    const o = fontkit.openSync(MARKETING_FONT_FILES[id]);
    f = "fonts" in o ? o.fonts[0]! : o;
    open.set(id, f);
  }
  return f;
}

export type Run = { d: string; width: number; cap: number };

/** The text as one path in a box whose capitals are `cap` high, left
 * edge at x, baseline at y; `stretch` widens it, `track` spaces it. */
export function marketingRun(font: MarketingFont, text: string, x: number,
  y: number, cap: number, track = 0, stretch = 1): Run {
  const f = face(font);
  const k = cap / (f.capHeight || f.unitsPerEm * 0.7);
  const run = f.layout(text);
  let pen = 0, d = "";
  run.glyphs.forEach((g, i) => {
    const p = run.positions[i]!;
    const gx = pen + p.xOffset;
    const pt = (px: number, py: number) =>
      `${n(x + (gx + px) * k * stretch)} ${n(y - (py + p.yOffset) * k)}`;
    for (const c of g.path.commands) {
      const a = c.args;
      if (c.command === "moveTo") d += `M${pt(a[0]!, a[1]!)}`;
      else if (c.command === "lineTo") d += `L${pt(a[0]!, a[1]!)}`;
      else if (c.command === "quadraticCurveTo") {
        d += `Q${pt(a[0]!, a[1]!)} ${pt(a[2]!, a[3]!)}`;
      } else if (c.command === "bezierCurveTo") {
        d += `C${pt(a[0]!, a[1]!)} ${pt(a[2]!, a[3]!)} ${pt(a[4]!, a[5]!)}`;
      } else d += "Z";
    }
    pen += p.xAdvance + track * f.unitsPerEm;
  });
  return { d, cap, width: (pen - track * f.unitsPerEm) * k * stretch };
}
