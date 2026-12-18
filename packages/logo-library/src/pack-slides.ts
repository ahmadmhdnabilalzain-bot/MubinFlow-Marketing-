// The slides of a pack: cover, logo suite, colour and type,
// applications, usage and principles. 1920 by 1080, drawn in code.
import { isDark, shift } from "./colour";
import type { LogoVariant } from "./mock-kit";
import { packLogoIn } from "./pack-logo";
import type { PackSpec } from "./pack-types";
import { box, label, mockRow, svgOf, t, tone, H, W } from "./slide-kit";

const bg = (spec: PackSpec): string => box(0, 0, W, H, 0,
  spec.palette.ground);
const head = (spec: PackSpec, title: string, no: number): string =>
  label(spec.name, 120, 104, spec.palette.ink)
  + label(`${String(no).padStart(2, "0")}`, W - 120, 104, spec.palette.ink,
    "end")
  + t("inter", title, 120, 190, 54, spec.palette.ink);

export function coverSlide(spec: PackSpec): string {
  const p = spec.palette;
  return svgOf(W, H, bg(spec) + label("Brand identity", 120, 104, p.ink)
    + packLogoIn(spec, "lockup", 120, 330, 900, 300)
    + t("inter", spec.tagline, 120, 800, 30, shift(p.ink, 0.25))
    + box(1100, 80, 700, 920, 56, p.primary)
    + `<circle cx="1620" cy="260" r="150" fill="${p.secondary}" opacity=".5"/>`
    + `<circle cx="1280" cy="820" r="90" fill="${p.accent}" opacity=".7"/>`
    + packLogoIn(spec, "reverse-mark", 1180, 320, 540, 440)
    + label(spec.sector, 1160, 960, p.ground));
}

const CELLS: [LogoVariant, string, number][] = [
  ["lockup", "Primary lockup", 0], ["reverse", "Reversed", 1],
  ["reverse-stack", "Stacked, reversed", 2], ["stack", "Stacked", 3],
  ["mark", "Mark", 4], ["mono", "One colour", 5]];

export function logosSlide(spec: PackSpec): string {
  const p = spec.palette;
  const grounds = [shift(p.ground, 0.04), p.ink, p.primary,
    shift(p.secondary, 0.12), shift(p.ground, -0.05), shift(p.accent, 0.3)];
  const cells = CELLS.map(([v, name, i]) => {
    const x = 120 + (i % 3) * 570, y = 270 + Math.floor(i / 3) * 360;
    const g = grounds[i]!;
    return box(x, y, 540, 330, 28, g, 'stroke="#00000012"')
      + packLogoIn(spec, v, x + 40, y + 40, 460, 190)
      + label(name, x + 28, y + 304, isDark(g) ? p.ground : p.ink);
  }).join("");
  return svgOf(W, H, bg(spec) + head(spec, "Logo suite", 2) + cells);
}

const SW: [string, (s: PackSpec) => string][] = [["Ground", (s) =>
  s.palette.ground], ["Ink", (s) => s.palette.ink], ["Primary", (s) =>
  s.palette.primary], ["Secondary", (s) => s.palette.secondary],
["Accent", (s) => s.palette.accent]];
const rgb = (h: string): string => [1, 3, 5].map((i) => parseInt(h.slice(i,
  i + 2), 16)).join(" ");

export function colourSlide(spec: PackSpec): string {
  const p = spec.palette;
  const sw = SW.map(([name, f], i) => {
    const c = f(spec), y = 250 + i * 150, dk = isDark(c);
    return box(120, y, 820, 130, 22, c, 'stroke="#00000014"')
      + t("inter", name, 156, y + 56, 30, dk ? p.ground : p.ink)
      + label(`${c.toUpperCase()}   RGB ${rgb(c)}`, 156, y + 100,
        dk ? p.ground : p.ink);
  }).join("");
  const right = box(1000, 250, 800, 730, 28, shift(p.ground, -0.04))
    + t(spec.font, "Aa", 1060, 560, 250, p.primary)
    + t(spec.font, spec.name, 1060, 700, 64, p.ink)
    + t("inter", "Display and name", 1060, 760, 22, shift(p.ink, 0.3))
    + t("inter", "Text in Inter Bold", 1060, 850, 34, p.ink)
    + t("inter", "ABCDEFGHIJKLM 0123456789", 1060, 905, 22, shift(p.ink, 0.3));
  return svgOf(W, H, bg(spec) + head(spec, "Colour and type", 3) + sw + right);
}

export function appsSlide(spec: PackSpec): string {
  const p = spec.palette;
  return svgOf(W, H, bg(spec) + head(spec, "Applications", 4)
    + box(120, 250, 1680, 760, 40, p.secondary, 'opacity=".4"')
    + mockRow(spec, spec.mockups, 170, 290, 1580, 680));
}

export function usageSlide(spec: PackSpec): string {
  const p = spec.palette;
  const clear = box(120, 250, 780, 730, 28, shift(p.ground, -0.04))
    + `<rect x="260" y="470" width="500" height="290" fill="none" `
    + `stroke="${p.primary}" stroke-dasharray="10 10" stroke-width="3"/>`
    + packLogoIn(spec, "lockup", 300, 500, 420, 230)
    + t("inter", "Clear space: the height of the mark all round", 160, 920,
      24, p.ink);
  const bads: [string, (x: number) => string][] = [
    ["Do not stretch", (x) => packLogoIn(spec, "mark", x + 30, 330, 200, 70)
      .replace("meet", "none")],
    ["Do not rotate", (x) => `<g transform="rotate(-16 ${x + 130} 360)">`
      + `${packLogoIn(spec, "mark", x + 70, 300, 120, 120)}</g>`],
    ["Do not add effects", (x) => `<g filter="url(#mf-blur)" opacity=".5">`
      + `${packLogoIn(spec, "mono", x + 78, 328, 120, 120)}</g>`
      + packLogoIn(spec, "mark", x + 70, 300, 120, 120)]];
  const tiles = bads.map(([s, draw], i) => {
    const x = 960 + i * 290;
    return box(x, 250, 260, 260, 22, shift(p.ground, -0.04)) + draw(x)
      + `<path d="M${x + 30} 480L${x + 230} 280" stroke="${p.accent}" `
      + 'stroke-width="6" stroke-linecap="round" opacity=".85"/>'
      + t("inter", s, x + 20, 490, 18, p.ink);
  }).join("");
  const mins = box(960, 560, 840, 420, 28, p.primary)
    + packLogoIn(spec, "reverse", 1010, 610, 380, 160)
    + packLogoIn(spec, "reverse", 1010, 820, 150, 64)
    + t("inter", "Smallest size on screen", 1420, 700, 24, p.ground)
    + t("inter", "Lockup 120 px wide, mark 24 px", 1420, 745, 20,
      shift(p.ground, -0.12));
  return svgOf(W, H, bg(spec) + head(spec, "Using the logo", 5) + clear
    + tiles + mins);
}

const WORDS: [string, string][] = [["Clear", "Say one thing at a time."],
  ["Considered", "Every detail has a reason."], ["Consistent", "The same, "
    + "everywhere it appears."]];
export function principlesSlide(spec: PackSpec): string {
  const p = spec.palette;
  const cols = WORDS.map(([w, d], i) => {
    const x = 120 + i * 580;
    return box(x, 300, 560, 620, 30, i === 1 ? p.primary : tone(spec, -0.04))
      + t("inter", `0${i + 1}`, x + 50, 400, 40, i === 1 ? p.accent
        : p.primary)
      + t(spec.font, w, x + 50, 640, 68, i === 1 ? p.ground : p.ink)
      + t("inter", d, x + 50, 720, 24, i === 1 ? shift(p.ground, -0.1)
        : shift(p.ink, 0.25));
  }).join("");
  return svgOf(W, H, bg(spec) + head(spec, "Principles", 6) + cols);
}
