// The character bible: six anchors that hold a person's look from
// shot to shot (face, hair, build, skin, wardrobe, signature), written
// into every prompt the person is in. Characters are AI characters,
// never real people. The sheet is built here from what the script
// names and the pictures the caller supplies.
import { emptyContinuity, type ContinuitySheet, type Identity }
  from "./continuity";
import { LENS_OF, LIGHT_OF, type Style } from "./storyboard-camera";
import { idOf, type ScriptDoc } from "./storyboard-script";

export const ANCHORS = ["face", "hair", "build", "skin", "wardrobe",
  "signature"] as const;
export type Anchor = (typeof ANCHORS)[number];
export type Bible = Partial<Record<Anchor, string>>;

/** What the caller supplies for one named person, place or product. */
export type Supplied = { references?: string[]; identity?: Identity;
  bible?: Bible };
export type Supply = Record<string, Supplied>;

/** What was supplied for a name, matched however it is written. */
export function supplied(supply: Supply, name: string):
Supplied | undefined {
  const k = Object.keys(supply).find((x) => idOf(x) === idOf(name));
  return k === undefined ? undefined : supply[k];
}

/** The anchors as one sentence, in a fixed order. */
export function anchorText(name: string, b: Bible | undefined) {
  const parts = ANCHORS.map((a) => b?.[a] ? `${a}: ${b[a]}` : "")
    .filter(Boolean);
  return parts.length ? `${name} (${parts.join("; ")})` : name;
}

/** Anchors a person still lacks. */
export const missingAnchors = (b: Bible | undefined) =>
  ANCHORS.filter((a) => !b?.[a]);

/** Reference pictures the sheet needs but the caller has not given. */
export function lacks(c: ContinuitySheet): string[] {
  const out: string[] = [];
  for (const [kind, l] of [["character", c.characters],
    ["place", c.places], ["product", c.products]] as const) {
    for (const s of l) {
      if (s.references.length === 0 && !s.identity) {
        out.push(`${kind}:${s.id}`);
      }
    }
  }
  return out;
}

/** Builds the continuity sheet of a film from the script, the supplied
 * pictures and identities, the chosen style, and the lens and light
 * looks its shots use. */
export function buildSheet(doc: ScriptDoc, supply: Supply,
  style: Style): ContinuitySheet {
  const c = emptyContinuity();
  for (const p of doc.people) {
    const got = supplied(supply, p.name);
    c.characters.push({ id: idOf(p.name), name: `${p.name} (AI character)`,
      references: got?.references ?? [],
      ...(got?.identity ? { identity: got.identity } : {}) });
  }
  const seen = new Set<string>();
  for (const s of doc.scenes) {
    const id = idOf(s.place);
    if (seen.has(id)) continue;
    seen.add(id);
    const got = supplied(supply, s.place);
    c.places.push({ id, name: s.place,
      references: got?.references ?? [] });
  }
  for (const l of Object.values(LENS_OF)) c.lens.push({ ...l });
  for (const l of Object.values(LIGHT_OF)) c.light.push({ ...l });
  c.grade.push({ ...style });
  return c;
}
