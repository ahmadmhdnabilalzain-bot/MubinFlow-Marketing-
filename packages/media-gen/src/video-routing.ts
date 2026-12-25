// Which of the two video models makes a clip (LEDGER 4pa, 5at, 5ax).
// Price never chooses: the model comes per shot from kept results
// (org/film-model-results.json), and where they do not settle it, from
// one small costed test take. Capability decides only what a model
// cannot do (fal's schemas, read 2026-12-18): Muse Video 2.0 is 4 to
// 30 s, 720p, one first picture and no end frame; Happy Wan goes up to
// 45 s and 1080p. A 1080p ask never picks a model: the export resizes.
// Where nothing forces one, Muse is the default, and the film maker
// refuses a person shot, or a switch off the default, that no result
// backs (social-genfilm-models.mjs). Pictures are chosen by kind in
// gen-models.ts, not here.
import { chooseForShot, type ShotNeedIn, type SwapRecord }
  from "./catalogue-switch";

type Source = { kind: "page"; readOn: string; name: string };
const SRC: Source = { kind: "page", readOn: "2026-12-18",
  name: "fal.ai OpenAPI and pages for muse-video-2 and happy-wan" };

/** The rule, as data: each row says when it holds and why. */
export const VIDEO_RULE = [
  { model: "happy_wan", when: "a start or end frame, or more than 30 "
    + "seconds", source: SRC },
  { model: "muse_video_2_0", when: "the default where nothing forces "
    + "one; a kept result or test take may name the other", source: SRC },
] as const;

/** What a clip needs, read from the sheet and the ask. */
export type VideoNeed = {
  seconds?: number; width?: number; height?: number;
  /** The reference roles on the sheet ("first-frame", ...). */
  roles: readonly (string | undefined)[];
};

export type VideoChoice = { ok: true; model: string; why: string;
  source: Source } | { ok: false; message: string };

/** Pure: the same need always gives the same model. */
export function chooseVideo(n: VideoNeed): VideoChoice {
  const frames = n.roles.some((r) => r === "first-frame"
    || r === "last-frame");
  const hd = n.width !== undefined && n.height !== undefined
    && Math.min(n.width, n.height) >= 1080;
  const long = (n.seconds ?? 0) > 30;
  // Muse's schema takes 20 reference pictures, Happy Wan's 50
  const many = n.roles.length > 20;
  const why = frames ? "a start or end frame"
    : long ? "more than 30 seconds"
      : many ? "more than 20 references" : null;
  if (why) return { ok: true, model: "happy_wan", source: SRC,
    why: `happy_wan: ${why}, which Muse Video 2.0 cannot do` };
  return { ok: true, model: "muse_video_2_0", source: SRC,
    why: "muse_video_2_0: the default, nothing here needs Happy Wan; "
      + "a kept result or test take may name the other"
      + (hd ? "; made at 720p and resized to 1080p at the export" : "") };
}

export type ShotModels = { ok: true; models: Record<string, string>;
  swaps: SwapRecord[] } | { ok: false; message: string; shot: string };

/** Chooses a model for every shot of a film before any spend (CB44).
 * A swap is kept as a record; the first shot with no fit stops the
 * film and is named. */
export function chooseShotModels(needs: ShotNeedIn[],
  estimate: (shot: string, model: string) => number | null): ShotModels {
  const models: Record<string, string> = {}; const swaps: SwapRecord[] = [];
  for (const n of needs) {
    const c = chooseForShot(n, (m) => estimate(n.shot, m));
    if (!c.ok) return { ok: false, shot: c.shot, message: c.message };
    models[c.shot] = c.model;
    if (c.swap) swaps.push(c.swap);
  }
  return { ok: true, models, swaps };
}
