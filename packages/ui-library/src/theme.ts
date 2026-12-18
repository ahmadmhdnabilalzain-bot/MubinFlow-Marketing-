// Theme: the few values a brand sets. Default is the MubinFlow
// palette; marketingThemeFromDesignMd reads any brand's DESIGN.md
// (the note brand-kit writes) so the same components wear its colours.
export type MarketingLang = "en" | "ar";
export type MarketingMode = "light" | "dark" | "auto";

export type MarketingTheme = {
  name: string;
  ink: string;
  paper: string;
  accent: string;
  onAccent: string;
  fontLatin: string;
  fontArabic: string;
  radius: [number, number, number];
  space: number;
  motion: { fastMs: number; slowMs: number; easing: string };
};

export const MARKETING_DEFAULT_THEME: MarketingTheme = {
  name: "MubinFlow",
  ink: "oklch(0.194 0.016 256.8)",
  paper: "oklch(0.972 0.003 247.9)",
  accent: "oklch(0.854 0.15 88.7)",
  onAccent: "oklch(0.194 0.016 256.8)",
  fontLatin: '"Montserrat Variable", ui-sans-serif, system-ui, sans-serif',
  fontArabic: '"IBM Plex Sans Arabic", "Noto Sans Arabic", system-ui, '
    + "sans-serif",
  radius: [4, 8, 16],
  space: 8,
  motion: { fastMs: 150, slowMs: 400, easing: "cubic-bezier(.2,0,0,1)" },
};

export const marketingDir = (lang: MarketingLang): "ltr" | "rtl" =>
  lang === "ar" ? "rtl" : "ltr";

/** CSS custom properties that carry a theme into the components. */
export function marketingThemeVars(t: MarketingTheme):
  Record<string, string> {
  return {
    "--mf-ink": t.ink, "--mf-paper": t.paper, "--mf-accent": t.accent,
    "--mf-on-accent": t.onAccent, "--mf-font-latin": t.fontLatin,
    "--mf-font-arabic": t.fontArabic, "--mf-space": `${t.space}px`,
    "--mf-r1": `${t.radius[0]}px`, "--mf-r2": `${t.radius[1]}px`,
    "--mf-r3": `${t.radius[2]}px`, "--mf-fast": `${t.motion.fastMs}ms`,
    "--mf-slow": `${t.motion.slowMs}ms`, "--mf-ease": t.motion.easing,
  };
}

const lin = (c: number): number => {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
};

/** WCAG relative luminance of a #rrggbb colour. */
export function marketingLuminance(hex: string): number {
  const m = /^#([0-9a-f]{6})$/i.exec(hex);
  if (!m) throw new Error(`not a #rrggbb colour: ${hex}`);
  const n = parseInt(m[1]!, 16);
  return 0.2126 * lin((n >> 16) & 255) + 0.7152 * lin((n >> 8) & 255)
    + 0.0722 * lin(n & 255);
}

export function marketingContrast(a: string, b: string): number {
  const [hi, lo] = [marketingLuminance(a), marketingLuminance(b)]
    .sort((x, y) => y - x);
  return (hi! + 0.05) / (lo! + 0.05);
}

const HEX = "#[0-9A-Fa-f]{6}";
type Row = { id: string; hex: string; role: string };

function rowsOf(md: string): Row[] {
  const re = new RegExp(`^- \\*\\*.+?\\*\\* \`(${HEX})\` \\((\\w+)\\)`
    + ": token `([a-z0-9-]+)`", "gm");
  return [...md.matchAll(re)].map((m) => ({ hex: m[1]!, role: m[2]!,
    id: m[3]! }));
}

/** A colour named in the note: a palette id, or a #rrggbb value. */
function resolve(v: string, rows: Row[]): string {
  if (new RegExp(`^${HEX}$`).test(v)) return v;
  const r = rows.find((x) => x.id === v);
  if (!r) throw new Error(`DESIGN.md names colour ${v} but lists no `
    + "token for it");
  return r.hex;
}

/** The first colour of accent, primary, ink that text can sit on. */
function accentOf(rows: Row[], ink: string, paper: string):
  { accent: string; onAccent: string } {
  const pick = (r: string) => rows.find((x) => x.role === r)?.hex;
  for (const c of [pick("accent"), pick("primary"), ink]) {
    if (!c) continue;
    const on = marketingContrast(ink, c) >= marketingContrast(paper, c)
      ? ink : paper;
    if (marketingContrast(on, c) >= 4.5 || c === ink)
      return { accent: c, onAccent: on };
  }
  return { accent: ink, onAccent: paper };
}

function typeOf(md: string, t: MarketingTheme): Partial<MarketingTheme> {
  const latin = /^- Latin: headings `(.+?)`, body `(.+?)`/m.exec(md);
  const arabic = /^- Arabic: headings `(.+?)`, body `(.+?)`/m.exec(md);
  const stack = (f: string, tail: string) => `"${f}", ${tail}`;
  return {
    fontLatin: latin ? stack(latin[2]!, "ui-sans-serif, system-ui, "
      + "sans-serif") : t.fontLatin,
    fontArabic: arabic ? stack(arabic[2]!, "system-ui, sans-serif")
      : t.fontArabic,
  };
}

function systemOf(md: string, t: MarketingTheme): Partial<MarketingTheme> {
  const sp = /Base unit (\d+)px/.exec(md);
  const ra = /Corners ((?:\d+, ?)*\d+)px/.exec(md);
  const mo = /Fast (\d+)ms .*?slow (\d+)ms .*?easing `(.+?)`/s.exec(md);
  const r = ra ? ra[1]!.split(",").map(Number) : [];
  return {
    space: sp ? Number(sp[1]) : t.space,
    radius: r.length === 3 ? [r[0]!, r[1]!, r[2]!] : t.radius,
    motion: mo ? { fastMs: Number(mo[1]), slowMs: Number(mo[2]),
      easing: mo[3]! } : t.motion,
  };
}

/** A theme from a DESIGN.md text. Throws if ink or paper is absent. */
export function marketingThemeFromDesignMd(md: string): MarketingTheme {
  const ip = /Ink is `([^`]+)`; paper is `([^`]+)`/.exec(md);
  if (!ip) throw new Error("DESIGN.md has no ink and paper line");
  const rows = rowsOf(md);
  const [ink, paper] = [resolve(ip[1]!, rows), resolve(ip[2]!, rows)];
  const name = /^# (.+?): design system/m.exec(md)?.[1]
    ?? MARKETING_DEFAULT_THEME.name;
  const base = { ...MARKETING_DEFAULT_THEME, name, ink, paper,
    ...accentOf(rows, ink, paper) };
  return { ...base, ...typeOf(md, base), ...systemOf(md, base) };
}
