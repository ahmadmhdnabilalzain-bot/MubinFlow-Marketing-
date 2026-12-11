// Box shadows read from CSS text, as W3C shadow tokens. Only plain
// `box-shadow` declarations are read; the most used values come first.
import { token, px, type Token } from "./tokens";

type Layer = { color: string; offsetX: string; offsetY: string;
  blur: string; spread: string; inset?: boolean };

function splitTop(v: string): string[] {
  const out: string[] = [];
  let depth = 0, cur = "";
  for (const ch of v) {
    if (ch === "(") depth++;
    if (ch === ")") depth--;
    if (ch === "," && depth === 0) { out.push(cur.trim()); cur = ""; }
    else cur += ch;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

function layer(s: string): Layer | null {
  const colour = /(rgba?\([^)]*\)|hsla?\([^)]*\)|#[0-9a-f]{3,8})/i.exec(s);
  const rest = s.replace(colour?.[0] ?? "", " ");
  const nums = rest.match(/-?\d*\.?\d+(?:px)?/g)?.map(parseFloat) ?? [];
  if (nums.length < 2) return null;
  const [x, y, blur = 0, spread = 0] = nums as number[];
  return { color: colour?.[0] ?? "#000000", offsetX: px(x!),
    offsetY: px(y!), blur: px(blur), spread: px(spread),
    ...(/\binset\b/.test(rest) ? { inset: true } : {}) };
}

/** Shadows named by how often the page uses them: shadow.1 is the
 * most used. Several layers become a list. */
export function shadowTokens(css: string[], max = 5): Record<string, Token> {
  const count = new Map<string, number>();
  for (const sheet of css) {
    for (const m of sheet.matchAll(/box-shadow\s*:\s*([^;}]+)/gi)) {
      const v = m[1]!.replace(/!important/i, "").trim();
      if (v && v !== "none") count.set(v, (count.get(v) ?? 0) + 1);
    }
  }
  const out: Record<string, Token> = {};
  [...count].sort((a, b) => b[1] - a[1]).slice(0, max).forEach(
    ([v, n], i) => {
      const layers = splitTop(v).map(layer);
      if (layers.some((l) => l === null)) return;
      const val = layers.length === 1 ? layers[0] : layers;
      out[String(i + 1)] = token(val, "shadow", {
        $description: `used ${n} time${n === 1 ? "" : "s"}` });
    });
  return out;
}
