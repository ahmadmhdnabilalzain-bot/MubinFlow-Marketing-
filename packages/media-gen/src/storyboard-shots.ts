// Scenes to a shot list: an establishing shot for every scene, then
// coverage of each beat with a camera size, angle and move and a
// length. Speech is kept on the shot for the voice track; the picture
// prompt only says the person speaks, never the words.
import type { Angle, Move, Size } from "./storyboard-camera";
import type { Beat, SceneDoc } from "./storyboard-script";

export type Shot = {
  id: string; scene: string; size: Size; angle: Angle; move: Move;
  seconds: number; action: string; cast: string[];
  line?: { who: string; text: string }; caption?: string;
};

const words = (s: string) => s.split(/\s+/).filter(Boolean).length;
const half = (n: number) => Math.round(n * 2) / 2;

const DETAIL = new RegExp("\\b(hand|hands|eyes|finger|fingers|jar|"
  + "cup|phone|screen|label|lifts|holds|opens|pours|taps|smiles|tear)\\b",
  "i");
const MOTION: [RegExp, Move][] = [
  [/\b(walks|runs|follows|drives|rides|crosses)\b/i, "track"],
  [/\b(enters|arrives|turns|looks around|scans)\b/i, "pan"],
  [/\b(notices|looks|opens|reveals|realises|discovers)\b/i, "push-in"],
  [/\b(leaves|exits|steps back|fades)\b/i, "pull-out"],
  [/\b(rises|soars|above|skyline|drone)\b/i, "crane"],
];

function moveFor(text: string): Move {
  return MOTION.find(([re]) => re.test(text))?.[1] ?? "static";
}

function actionShot(b: Extract<Beat, { kind: "action" }>,
  cast: string[]): Omit<Shot, "id" | "scene"> {
  const size: Size = DETAIL.test(b.text) ? "close-up" : "medium";
  return { size, angle: "eye-level", move: moveFor(b.text),
    seconds: Math.min(8, Math.max(2, half(words(b.text) / 2.5))),
    action: b.text, cast: castIn(b.text, cast) };
}

function castIn(text: string, cast: string[]) {
  const t = text.toLowerCase();
  const hit = cast.filter((c) => t.includes(c.toLowerCase()));
  return hit.length ? hit : cast.slice(0, 1);
}

function lineShot(b: Extract<Beat, { kind: "line" }>, flip: boolean,
  cast: string[]): Omit<Shot, "id" | "scene"> {
  const two = cast.length > 1;
  const size: Size = two && flip ? "over-shoulder" : "close-up";
  const how = b.note ? `, ${b.note}` : "";
  return { size, angle: "eye-level", move: "static",
    seconds: Math.min(10, Math.max(2, half(words(b.text) / 2.5 + 0.5))),
    action: `${b.who} speaks${how}`, cast: [b.who],
    line: { who: b.who, text: b.text } };
}

function opening(s: SceneDoc): Omit<Shot, "id" | "scene"> {
  const where = `${s.place}${s.inside === false ? ", outdoors" : ""}`;
  return { size: "wide", angle: s.time === "night" ? "low" : "eye-level",
    move: s.inside === false ? "crane" : "pan", seconds: 3,
    action: `Establishing view of ${where}, ${s.time}`, cast: [] };
}

/** Covers one scene as shots, numbered `<scene>-<n>`. */
export function coverScene(s: SceneDoc): Shot[] {
  const out: Omit<Shot, "id" | "scene">[] = [opening(s)];
  let flip = false; let note: string | undefined;
  for (const b of s.beats) {
    if (b.kind === "caption") { note = b.text; continue; }
    const one = b.kind === "line" ? lineShot(b, flip, s.cast)
      : actionShot(b, s.cast);
    if (b.kind === "line") flip = !flip;
    if (note !== undefined) { one.caption = note; note = undefined; }
    out.push(one);
  }
  return out.map((o, i) => ({ ...o, id: `${s.id}-${i + 1}`,
    scene: s.id }));
}
