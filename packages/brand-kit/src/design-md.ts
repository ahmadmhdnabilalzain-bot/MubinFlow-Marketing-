// DESIGN.md: the plain design-system note a site-building agent reads
// first. Written from the identity decision and our token rules; the
// shape (named sections, plain prose, values beside reasons) follows
// the public DESIGN.md convention, the words are ours.
import { ratioText } from "./colour";
import { readPair } from "./pairs";
import type { Identity } from "./types";

export type DesignExtras = {
  space?: number;          // base unit in px
  radius?: number[];       // corner radii in px, small to large
  motion?: { fastMs: number; slowMs: number; easing: string };
};

const DEFAULTS: Required<DesignExtras> = {
  space: 8, radius: [4, 8, 16],
  motion: { fastMs: 150, slowMs: 400, easing: "cubic-bezier(.2,0,0,1)" },
};

const USE = { text: "body", "large-text": "large", graphic: "mark" } as const;

function colours(id: Identity): string[] {
  const rows = id.palette.map((c) =>
    `- **${c.name}** \`${c.hex}\` (${c.role}): token \`${c.id}\`.`);
  return ["## Colour roles", "",
    `Ink is \`${id.ink}\`; paper is \`${id.paper}\`.`, "", ...rows];
}

function pairs(id: Identity): string[] {
  const hex = (k: string) => id.palette.find((c) => c.id === k)!.hex;
  const rows = id.contrast.map((p) => {
    const r = readPair(hex(p.text), hex(p.background), USE[p.use]);
    return `- \`${p.text}\` on \`${p.background}\` for ${p.use}: `
      + `${ratioText(r.wcag)}, Lc ${r.lc.toFixed(0)}, `
      + (r.pass ? "passes both tests." : "FAILS: do not use.");
  });
  return ["## Approved pairs", "",
    "Use only these text and ground pairs. A pass needs WCAG 2.x and "
    + "APCA to agree. Measured by script, not a legal claim.", "", ...rows];
}

function type(id: Identity): string[] {
  const t = id.type;
  if (!t) return ["## Type", "", "Interface type is not chosen yet. "
    + "Do not invent a pairing: ask for it."];
  const fam = (n: string, f: { heading: string; body: string }) =>
    `- ${n}: headings \`${f.heading}\`, body \`${f.body}\`.`;
  return ["## Type", "", fam("Latin", t.latin),
    ...(t.arabic ? [fam("Arabic", t.arabic),
      "- Arabic text is never split by letter, never letter-spaced."]
      : []),
    "- Body at 16px or more; line length 45 to 75 characters."];
}

function system(e: Required<DesignExtras>): string[] {
  const u = e.space, m = e.motion;
  return ["## Spacing", "",
    `Base unit ${u}px. Steps: ${[1, 2, 3, 4, 6, 8].map((n) =>
      n * u).join(", ")}px. No value off the scale.`,
    "", "## Radius", "", `Corners ${e.radius.join(", ")}px; `
    + "pick one per component family and keep it.",
    "", "## Motion", "",
    `Fast ${m.fastMs}ms for feedback, slow ${m.slowMs}ms for entrances, `
    + `easing \`${m.easing}\`. Move transform and opacity only. Every `
    + "effect has a reduced-motion form that shows the end state."];
}

function dos(id: Identity): string[] {
  return ["## Do and don't", "",
    `- Do keep one primary colour per screen; ${id.name} accents `
    + "stay under a tenth of the page.",
    "- Do build right-to-left as a mirror, not an afterthought.",
    "- Don't add a colour, font or radius this note does not list.",
    "- Don't put text on a ground that is not in the approved pairs.",
    "- Don't stretch, recolour or outline the mark."];
}

/** The DESIGN.md text for an identity. Same input, same output. */
export function designMd(id: Identity, x: DesignExtras = {}): string {
  const e = { ...DEFAULTS, ...x };
  return [`# ${id.name}: design system`, "",
    "Read this before you build. It lists every colour, type choice "
    + "and rule you may use; anything missing is not approved.", "",
    ...colours(id), "", ...pairs(id), "", ...type(id), "",
    ...system(e), "", ...dos(id), ""].join("\n");
}
