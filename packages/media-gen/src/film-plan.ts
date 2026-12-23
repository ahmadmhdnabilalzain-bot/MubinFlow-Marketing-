// Shot planning: every shot of a film gets the references of what it
// shows, the same wardrobe, light, lens and grade notes, and (where
// chained) the last frame of the shot before. A shot that names a
// character or product with no reference is refused, never guessed.
import { filmChecks, type FilmChecks, type FilmGuard }
  from "./film-chain-guard";
import type { ContinuitySheet, Identity, Subject } from "./continuity";
import { FAL_ENDPOINTS, falEndpoint } from "./fal-ops";

/** The most reference pictures a film model says it takes. */
const picturesOf = (model: string): number => FAL_ENDPOINTS[
  falEndpoint(model, "reference-to-video") ?? ""]?.params
  .reference_image_urls?.maxN ?? 0;
/** With no model chosen yet: what the roomiest one takes. */
const MOST = Math.max(picturesOf("muse_video_2_0"),
  picturesOf("happy_wan"));

/** One shot as the planner is told it. */
export type ShotIn = {
  id: string; prompt: string; seconds: number;
  characters?: string[]; products?: string[]; place?: string;
  wardrobe?: string; light?: string; lens?: string; grade?: string;
  /** Start from the last frame of the shot before. */
  chain?: boolean;
};

/** One reference a shot carries. */
export type PlannedRef = { file: string;
  role: "subject" | "style" | "first-frame" | "last-frame"; of: string };

/** One shot as planned. `firstFrameOf` names the shot whose last frame
 * starts this one; the file is only known once that shot is made. */
export type PlannedShot = { id: string; prompt: string; seconds: number;
  references: PlannedRef[]; identities: Identity[];
  firstFrameOf: string | null; looks: string[] };

/** `checks` is present when the film passed the free checks. */
export type PlanOut = { ok: true; shots: PlannedShot[];
  checks?: FilmChecks } | { ok: false; message: string };

const pick = <T extends { id: string }>(l: T[], id: string) =>
  l.find((x) => x.id === id);

/** What a subject adds: pictures first, else refuse. */
function subjectRefs(kind: string, s: Subject | undefined, id: string):
PlannedRef[] | string {
  if (!s) return `${kind} "${id}" is not in the continuity sheet`;
  if (s.references.length === 0 && !s.identity) {
    return `${kind} "${id}" has no reference picture or identity`;
  }
  return s.references.map((file) => ({ file, role: "subject" as const,
    of: id }));
}

function lookNote(c: ContinuitySheet, shot: ShotIn) {
  const out: string[] = []; const refs: PlannedRef[] = [];
  const kinds = [["wardrobe", c.wardrobe], ["light", c.light],
    ["lens", c.lens], ["grade", c.grade]] as const;
  for (const [k, list] of kinds) {
    const want = shot[k];
    if (want === undefined) continue;
    const l = pick(list, want);
    if (!l) return `${k} "${want}" is not in the continuity sheet`;
    out.push(`${k}: ${l.note}`);
    for (const file of l.references ?? []) {
      refs.push({ file, role: "style", of: want });
    }
  }
  return { out, refs };
}

function oneShot(c: ContinuitySheet, s: ShotIn, prev: ShotIn | undefined,
  model: string | undefined): PlannedShot | string {
  if (s.chain && !prev) return `shot "${s.id}" chains from nothing`;
  const refs: PlannedRef[] = []; const ids: Identity[] = [];
  const named: [string, Subject[], string[]][] = [
    ["character", c.characters, s.characters ?? []],
    ["product", c.products, s.products ?? []]];
  for (const [kind, list, wanted] of named) {
    for (const id of wanted) {
      const got = subjectRefs(kind, pick(list, id), id);
      if (typeof got === "string") return `shot "${s.id}": ${got}`;
      refs.push(...got);
      const idt = pick(list, id)?.identity;
      if (idt) ids.push(idt);
    }
  }
  if (s.place !== undefined) {
    const got = subjectRefs("place", pick(c.places, s.place), s.place);
    if (typeof got === "string") return `shot "${s.id}": ${got}`;
    refs.push(...got);
  }
  const l = lookNote(c, s);
  if (typeof l === "string") return `shot "${s.id}": ${l}`;
  const most = picturesOf(model ?? "") || MOST;
  if (refs.length + l.refs.length > most) {
    return `shot "${s.id}" has ${refs.length + l.refs.length} reference `
      + `pictures; ${model ?? "no film model"} takes at most ${most}`;
  }
  return { id: s.id, prompt: s.prompt, seconds: s.seconds,
    references: [...refs, ...l.refs], identities: ids,
    firstFrameOf: s.chain && prev ? prev.id : null, looks: l.out };
}

/** Plans every shot of a film against the continuity sheet. With a
 * guard, the free checks run first, in order, and any refusal stops
 * the film before a paid create; warnings and swaps stay on the plan. */
export function planFilm(c: ContinuitySheet, shots: ShotIn[],
  guard?: FilmGuard): PlanOut {
  const bare = guard ? productCarried(c, shots) : undefined;
  if (bare) return bare;
  const checked = guard ? filmChecks(guard, shots) : undefined;
  if (checked && !checked.ok) return { ok: false,
    message: checked.message };
  const out = planShots(c, shots, checked?.ok ? checked.models : {});
  return out.ok && checked?.ok ? { ...out, checks: {
    warnings: checked.warnings, swaps: checked.swaps,
    models: checked.models } } : out;
}

/** A film for a client who has a product carries its reference in at
 * least one shot (4da; checked on the client path, where a guard
 * is given): the real product, from the client's own
 * pictures, is never left out of the plan. */
function productCarried(c: ContinuitySheet, shots: ShotIn[]):
PlanOut | undefined {
  const held = c.products.filter((p) => p.references.length > 0);
  if (held.length === 0) return undefined;
  const used = new Set(shots.flatMap((s) => s.products ?? []));
  if (held.some((p) => used.has(p.id))) return undefined;
  return { ok: false, message: "the film plan carries no product "
    + `reference: no shot shows ${held.map((p) => `"${p.id}"`)
      .join(" or ")} (4da)` };
}

function planShots(c: ContinuitySheet, shots: ShotIn[],
  models: Record<string, string> = {}): PlanOut {
  const seen = new Set<string>(); const out: PlannedShot[] = [];
  for (const [i, s] of shots.entries()) {
    if (seen.has(s.id)) return { ok: false,
      message: `shot id "${s.id}" is used twice` };
    seen.add(s.id);
    if (!(s.seconds > 0)) return { ok: false,
      message: `shot "${s.id}" has no length` };
    const p = oneShot(c, s, shots[i - 1], models[s.id]);
    if (typeof p === "string") return { ok: false, message: p };
    out.push(p);
  }
  return { ok: true, shots: out };
}
