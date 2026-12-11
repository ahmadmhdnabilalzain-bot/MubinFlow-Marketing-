// Design tokens from two or three client colours: a full set, light
// and dark, every text and control pair checked against WCAG AA.
import {
  STEPS, WHITE, contrast, firstPassing, hexToHsl, hslToHex, normHex,
  onColour, ramp,
} from "./colour-ramp";

export interface TokenInput {
  primary: string;
  secondary?: string;
  accent?: string;
}
export interface PairCheck {
  name: string;
  fg: string;
  bg: string;
  ratio: number;
  min: number;
  pass: boolean;
}
export type Palette = Record<string, string>;
export interface TokenSet {
  light: Palette;
  dark: Palette;
  ramps: Record<string, Record<number, string>>;
  checks: PairCheck[];
  notes: string[];
}

const TEXT = 4.5, UI = 3;
const DOWN = [...STEPS].reverse() as number[];

export class TokenRefused extends Error {}

function readInput(i: TokenInput): string[] {
  const list = [i.primary, i.secondary, i.accent].filter(
    (c): c is string => c !== undefined);
  if (list.length < 1 || list.length > 3) {
    throw new TokenRefused("give one to three colours, primary first");
  }
  const out = list.map((c) => {
    try { return normHex(c); } catch {
      throw new TokenRefused(`not a six-digit hex colour: ${c}`);
    }
  });
  if (new Set(out).size !== out.length) {
    throw new TokenRefused("two of the colours are the same");
  }
  return out;
}

// A colour kept as given when it is a good control fill, else the
// nearest ramp step that reads against its own on-colour.
function control(hex: string, r: Record<number, string>, bg: string,
  notes: string[], label: string): string {
  const ok = (c: string) => contrast(c, onColour(c)) >= TEXT &&
    contrast(c, bg) >= UI;
  if (ok(hex)) return hex;
  const pick = STEPS.map((s) => r[s]!).find(ok);
  if (!pick) throw new TokenRefused(`no usable ${label} fill from ${hex}`);
  notes.push(`${label} ${hex} moved to ${pick} to pass AA`);
  return pick;
}

function build(mode: "light" | "dark", cols: string[], rs: TokenSet["ramps"],
  neutral: Record<number, string>, notes: string[]): Palette {
  const dark = mode === "dark";
  const bg = dark ? neutral[950]! : neutral[50]!;
  const surface = dark ? neutral[900]! : WHITE;
  const text = dark ? neutral[50]! : neutral[950]!;
  const muted = firstPassing(neutral, bg, TEXT, dark ? [...STEPS] : DOWN)!;
  const edge = firstPassing(neutral, bg, UI, dark ? [...STEPS] : DOWN)!;
  const roles = ["primary", "secondary", "accent"];
  const p: Palette = { bg, surface, text, muted, border: edge };
  cols.forEach((c, i) => {
    const role = roles[i]!;
    const fill = control(c, rs[role]!, bg, notes, `${mode} ${role}`);
    p[role] = fill;
    p[`on-${role}`] = onColour(fill);
    const asText = firstPassing(rs[role]!, bg, TEXT, dark ? [...STEPS] : DOWN);
    p[`${role}-text`] = asText ?? text;
  });
  p.link = p["primary-text"]!;
  p.focus = firstPassing(rs.primary!, bg, UI, dark ? [...STEPS] : DOWN) ??
    text;
  return p;
}

function pairs(mode: string, p: Palette): PairCheck[] {
  const list: [string, string, string, number][] = [
    ["text on bg", "text", "bg", TEXT],
    ["text on surface", "text", "surface", TEXT],
    ["muted on bg", "muted", "bg", TEXT],
    ["muted on surface", "muted", "surface", TEXT],
    ["link on bg", "link", "bg", TEXT],
    ["border on bg", "border", "bg", UI],
    ["focus on bg", "focus", "bg", UI],
    ["focus on surface", "focus", "surface", UI],
  ];
  for (const r of ["primary", "secondary", "accent"]) {
    if (!p[r]) continue;
    list.push([`on-${r} on ${r}`, `on-${r}`, r, TEXT],
      [`${r} control on bg`, r, "bg", UI],
      [`${r}-text on bg`, `${r}-text`, "bg", TEXT]);
  }
  return list.map(([name, f, b, min]) => {
    const ratio = contrast(p[f]!, p[b]!);
    return { name: `${mode}: ${name}`, fg: p[f]!, bg: p[b]!, ratio, min,
      pass: ratio >= min };
  });
}

export function checkTokens(t: Pick<TokenSet, "light" | "dark">): PairCheck[] {
  return [...pairs("light", t.light), ...pairs("dark", t.dark)];
}

export function makeTokens(input: TokenInput): TokenSet {
  const cols = readInput(input);
  const roles = ["primary", "secondary", "accent"];
  const ramps: TokenSet["ramps"] = {};
  cols.forEach((c, i) => { ramps[roles[i]!] = ramp(c); });
  const [h, s] = hexToHsl(cols[0]!);
  const neutral = ramp(hslToHex([h, Math.min(12, s * 0.15), 50]));
  ramps.neutral = neutral;
  const notes: string[] = [];
  const light = build("light", cols, ramps, neutral, notes);
  const dark = build("dark", cols, ramps, neutral, notes);
  const checks = checkTokens({ light, dark });
  const bad = checks.filter((c) => !c.pass);
  if (bad.length) {
    throw new TokenRefused("AA failed: " + bad.map((b) => b.name).join(", "));
  }
  return { light, dark, ramps, checks, notes };
}

export const SCALE = {
  space: [4, 8, 12, 16, 24, 32, 48, 64, 96],
  radius: { s: 4, m: 8, l: 16 },
  type: { s: 0.875, m: 1, l: 1.25, xl: 1.75, xxl: 2.5, hero: 3.5 },
  motion: { fast: 150, base: 300, slow: 600 },
} as const;

function block(sel: string, p: Palette): string {
  const rows = Object.entries(p).map(([k, v]) => `  --c-${k}: ${v};`);
  return `${sel} {\n${rows.join("\n")}\n}`;
}

// CSS custom properties: light by default, dark by media query or by
// an explicit data-theme, with the light theme still reachable.
export function tokensCss(t: TokenSet): string {
  const sp = SCALE.space.map((v, i) => `  --space-${i + 1}: ${v / 16}rem;`);
  const ty = Object.entries(SCALE.type).map(([k, v]) =>
    `  --text-${k}: ${v}rem;`);
  const rd = Object.entries(SCALE.radius).map(([k, v]) =>
    `  --radius-${k}: ${v}px;`);
  const mo = Object.entries(SCALE.motion).map(([k, v]) =>
    `  --dur-${k}: ${v}ms;`);
  const root = [...sp, ...ty, ...rd, ...mo].join("\n");
  const ramps = Object.entries(t.ramps).flatMap(([n, r]) =>
    Object.entries(r).map(([s, v]) => `  --${n}-${s}: ${v};`)).join("\n");
  return [
    block(":root", t.light).replace("}", `${root}\n${ramps}\n}`),
    "@media (prefers-color-scheme: dark) {\n" +
      block(':root:not([data-theme="light"])', t.dark) + "\n}",
    block(':root[data-theme="dark"]', t.dark),
    block(':root[data-theme="light"]', t.light),
  ].join("\n");
}
