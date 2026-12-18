// Script in, a planned film out: the script is read, covered with
// shots, given its continuity sheet, and handed to the film planner
// (`planFilm`), which refuses anything it cannot reference.
import { readContinuity, type ContinuitySheet } from "./continuity";
import { planFilm, type PlanOut, type ShotIn } from "./film-plan";
import type { FilmGuard } from "./film-chain-guard";
import { splitTakes, takeLimits, type FilmTake } from "./film-chain";
import {
  ANGLE_TEXT, MOVE_TEXT, SIZE_TEXT, LENS_OF, LIGHT_OF, STYLES, styleNames,
} from "./storyboard-camera";
import {
  anchorText, buildSheet, lacks, missingAnchors, supplied, type Supply,
} from "./storyboard-bible";
import { coverScene, type Shot } from "./storyboard-shots";
import { idOf, readScript, type ScriptDoc } from "./storyboard-script";

export type StoryOptions = {
  style?: string; supply?: Supply;
  /** Longest single take, seconds (default 8). */
  maxTake?: number;
  /** The model and mode the takes are cut for; its length rule sets
   * the shortest take (default muse_video_2_0, generate). */
  model?: string; mode?: string;
};

export type Storyboard = {
  doc: ScriptDoc; shots: Shot[]; sheet: ContinuitySheet;
  film: FilmTake[];
  /** Pictures still to be made: `kind:id`. */
  needs: string[];
  /** Bible anchors still empty: `name:anchor`. */
  gaps: string[];
};

export type StoryOut = { ok: true; board: Storyboard }
  | { ok: false; message: string };

function prompt(sh: Shot, supply: Supply, style: string) {
  const who = sh.cast.map((n) => anchorText(n,
    supplied(supply, n)?.bible)).join(" and ");
  const bits = [`${SIZE_TEXT[sh.size]}, ${ANGLE_TEXT[sh.angle]}, `
    + `${MOVE_TEXT[sh.move]}`, sh.action + "."];
  if (who && !sh.action.startsWith("Establishing")) {
    bits.push(`Appearing: ${who}.`);
  }
  bits.push(STYLES[style]!.note + ".");
  return bits.join(" ");
}

function shotIn(doc: ScriptDoc, sh: Shot, supply: Supply,
  style: string): ShotIn {
  const sc = doc.scenes.find((s) => s.id === sh.scene)!;
  const first = sh.id.endsWith("-1");
  const place = idOf(sc.place);
  return { id: sh.id, prompt: prompt(sh, supply, style),
    seconds: sh.seconds, place, lens: LENS_OF[sh.size].id,
    light: LIGHT_OF[sc.time].id, grade: STYLES[style]!.id,
    characters: sh.cast.map(idOf), chain: !first };
}

/** Reads a script and plans a film from it. `needs` lists the pictures
 * that must still be made before the film can be planned. */
export function storyboard(text: string, o: StoryOptions = {}): StoryOut {
  const style = o.style ?? "realistic";
  if (!STYLES[style]) return { ok: false, message:
    `style "${style}" is unknown; use one of ${styleNames().join(", ")}` };
  const read = readScript(text);
  if (!read.ok) return read;
  const doc = read.doc; const supply = o.supply ?? {};
  const shots = doc.scenes.flatMap(coverScene);
  const sheet = readContinuity(buildSheet(doc, supply, STYLES[style]!));
  if (!sheet.ok) return sheet;
  const model = o.model ?? "muse_video_2_0";
  const mode = o.mode ?? "generate";
  const limits = takeLimits(model, mode);
  if (!limits) return { ok: false, message:
    `no length rule is held for ${model} (${mode}): read its page first` };
  if (limits.min > (o.maxTake ?? 8)) return { ok: false, message:
    `${model} takes no less than ${limits.min} s; maxTake ${o.maxTake} `
    + `is below it` };
  const film = shots.flatMap((sh) => splitTakes(
    shotIn(doc, sh, supply, style), o.maxTake ?? 8, limits));
  const gaps = doc.people.flatMap((p) => missingAnchors(
    supplied(supply, p.name)?.bible)
    .map((a) => `${p.name}:${a}`));
  return { ok: true, board: { doc, shots, sheet: sheet.sheet, film,
    needs: lacks(sheet.sheet), gaps } };
}

/** Hands the storyboard to the film planner with its free checks
 * (lock gate, rule table, lint, model choice). A guard is required:
 * no storyboard is planned for a paid create unchecked. */
export const planStoryboard = (b: Storyboard, guard: FilmGuard): PlanOut =>
  b.needs.length
    ? { ok: false, message: `pictures still needed: ${b.needs.join(", ")}` }
    : planFilm(b.sheet, b.film, guard);
