// The brand's logo in the variants a pack holds, as svg: the marks of
// the library drawn in the brand's colours with its name and face.
import { shift } from "./colour";
import { marketingLogo, marketingLogoSvg } from "./catalogue";
import type { LogoVariant } from "./mock-kit";
import type { PackSpec } from "./pack-types";
import { marketingLogoRoles } from "./build";

/** The brand's colours laid on a mark's roles, then the name's ink. */
function roleColours(spec: PackSpec, markId: string, flat?: string):
  string[] {
  const roles = marketingLogoRoles(marketingLogo(markId));
  const p = spec.palette;
  const set = [p.primary, p.secondary, p.accent, shift(p.primary, -0.12),
    shift(p.secondary, -0.1), shift(p.accent, -0.1)];
  return roles.map((_, i) => flat ?? (i === roles.length - 1 ? p.ink
    : set[i % set.length]!));
}

/** The options of one variant of the brand's logo. */
export function packVariant(spec: PackSpec, v: LogoVariant, markId =
  spec.mark): Parameters<typeof marketingLogoSvg>[1] {
  const base = { name: spec.name, font: spec.font, animate: false,
    layout: spec.layout } as const;
  const light = spec.palette.ground;
  const rev = roleColours(spec, markId).map((c, i, all) => i === all.length
    - 1 ? light : i === 0 ? light : c);
  const part = v.endsWith("mark") ? "mark" : v === "name" ? "name"
    : "lockup";
  const layout = v.endsWith("stack") ? "stack" : spec.layout;
  const colours = v.startsWith("reverse") ? rev : v === "mono"
    ? roleColours(spec, markId).map((_, i, all) => i === 0 || i === all.length
      - 1 ? spec.palette.ink : spec.palette.ground)
    : roleColours(spec, markId);
  return { ...base, layout, part, colours };
}

export function packLogoSvg(spec: PackSpec, v: LogoVariant, markId =
  spec.mark): string {
  return marketingLogoSvg(markId, packVariant(spec, v, markId));
}

/** The logo set into a box of an outer svg, centred, whole. */
export function packLogoIn(spec: PackSpec, v: LogoVariant, x: number,
  y: number, w: number, h: number, markId = spec.mark): string {
  const svg = packLogoSvg(spec, v, markId);
  const vb = /viewBox="([^"]+)"/.exec(svg)![1]!;
  const inner = svg.slice(svg.indexOf(">") + 1, svg.lastIndexOf("</svg>"));
  return `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${vb}" `
    + `preserveAspectRatio="xMidYMid meet">${inner}</svg>`;
}

/** A logo as its own file: the reversed ones carry their dark ground. */
export function packLogoFile(spec: PackSpec, v: LogoVariant, markId =
  spec.mark): string {
  const o = packVariant(spec, v, markId);
  return marketingLogoSvg(markId, v.startsWith("reverse")
    ? { ...o, ground: spec.palette.ink } : o);
}

const SUITE: LogoVariant[] = ["lockup", "stack", "mark", "reverse", "mono",
  "name"];
const SERIES: LogoVariant[] = ["lockup", "stack", "mark", "reverse",
  "reverse-stack", "mono", "reverse-mark"];

/** The logos a pack holds: library mark and variant, `logos` of them. */
export function packLogoList(spec: PackSpec): [string, LogoVariant][] {
  const marks = spec.marks ?? [spec.mark];
  const vs = spec.kind === "suite" ? SUITE : spec.logos > 7
    ? SERIES.slice(0, 6) : SERIES;
  const out: [string, LogoVariant][] = [];
  for (let i = 0; out.length < spec.logos; i++) {
    out.push([marks[Math.floor(i / vs.length) % marks.length]!,
      vs[i % vs.length]!]);
  }
  return out;
}
