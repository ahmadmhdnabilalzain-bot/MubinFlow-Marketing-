// Lane shader-b in the list a maker picks from (LIB-11): what each look
// is, when to use it, when not, and every prop written in full.
import { marketingLookSchema, type MarketingLookControl }
  from "../schema";
import { SHADER_B, shaderBRows, SHADER_B_TECHNIQUES } from "./index";
import type { Mood } from "../../look-catalogue";

export type BackdropEntry = { id: string; unit: string; family: string;
  name: string; summary: string; mood: Mood[]; look: string;
  use: string; avoid: string; props: string[] };

const prop = (c: MarketingLookControl): string => {
  if (c.kind === "colour")
    return `${c.key} (${c.label}; colour #rrggbb; ${c.default})`;
  if (c.kind === "choice")
    return `${c.key} (${c.label}; ${c.options.join(" or ")}; `
      + `${c.default})`;
  return `${c.key} (${c.label}; ${c.min} to ${c.max} in steps of `
    + `${c.step}; ${c.default})`;
};

const HOW = "Set mirrored to on for Arabic pages. Export it as an HTML, "
  + "React or Svelte block: it carries a still frame for reduced motion "
  + "and low power and a pause button.";

export const BACKDROP_CATALOGUE: readonly BackdropEntry[] =
  shaderBRows().map((row, i) => {
    const o = SHADER_B[i]!;
    const props = marketingLookSchema(row, SHADER_B_TECHNIQUES[i]!)
      .controls.map(prop);
    return { id: `backdrop.${o.id}`, unit: "shader-library",
      family: o.family, name: o.name, look: o.id, use: o.use,
      avoid: o.avoid, props, mood: o.mood as Mood[],
      summary: `${o.about} Use: ${o.use} Not when: ${o.avoid} `
        + `Props (name; range; default): ${props.join("; ")}. ${HOW}` };
  });

export const backdropFamilies = (): string[] =>
  [...new Set(BACKDROP_CATALOGUE.map((e) => e.family))].sort();

/** Entries by family and mood; either may be left out. */
export function pickBackdrops(q: { family?: string; mood?: string } = {}):
  BackdropEntry[] {
  return BACKDROP_CATALOGUE.filter((e) =>
    (!q.family || e.family === q.family)
    && (!q.mood || e.mood.includes(q.mood as Mood)));
}
