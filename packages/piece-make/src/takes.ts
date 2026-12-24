// Every shot of a reel: its clips, a take at a time through the
// TakeMaker, each checked, the best kept, the clips joined to the
// shot's length. Spend is asked of the ledger before each call.
import { END_709 } from "../../../tools/lib/rec709.mjs";
import fs from "node:fs";
import path from "node:path";
import { coverShot, MOST_TAKES, type Coverage, type ShotLine }
  from "@payroll/marketing-spec-cost";
import { bestOf, judgeTakes, type Verdict } from "./choose";
import { ffmpeg } from "./ff";
import type { Ledger } from "./ledger";
import { Stop } from "./run";
import { together, type Pool } from "./par";
import type { Log } from "./log";
import { measureTake } from "./measure";
import type { TakeMaker, TakeRequest } from "./types";

/** Most paid takes of one clip (LEDGER 4k), the planned and the extra
 * ones together, over every make of the piece. */
export const TAKES_MAX = MOST_TAKES;

/** The takes already paid for, by clip, kept from make to make. */
export type Bought = Map<string, { take: number; file: string;
  measure: Awaited<ReturnType<typeof measureTake>> }[]>;

export interface ShotCtx {
  maker: TakeMaker; ledger: Ledger; log: Log; dir: string;
  width: number; height: number; fps: number; rate: number;
  /** The beat gate's fixes of the make before; empty on the first. */
  fixes?: readonly string[];
  /** Fewer takes for one clip than TAKES_MAX; never more. */
  maxTakes?: number;
  /** Shared by the makes of one piece, so a remake buys no third. */
  bought?: Bought;
  /** The calls of the piece in flight; none: no limit. */
  pool?: Pool;
}

async function takeCall(c: ShotCtx, r: TakeRequest) {
  const key = `video:${r.shot.id}`;
  const free = c.ledger.reserve(key, await c.maker.estimate(r));
  let made;
  try { made = await c.maker.generate(r, c.dir); } finally { free(); }
  c.ledger.charge(key, made.costAedMicros);
  return made;
}

async function oneTake(c: ShotCtx, r: TakeRequest) {
  const made = await (c.pool ? c.pool.run(() => takeCall(c, r))
    : takeCall(c, r));
  const measure = await measureTake(made.file);
  return { take: r.take, file: made.file, measure };
}

function note(v: Verdict): string {
  return `take ${v.take}: ${v.ok ? "usable" : "refused: "
    + v.reasons.join("; ")} (sharpness ${v.measure.sharpness.toFixed(1)}, `
    + `motion ${v.measure.motion.toFixed(2)})`;
}

/** The best clip for one clip slot: the planned takes, then more one
 * at a time (inside the sheet) until one passes. */
async function bestClip(c: ShotCtx, shot: ShotLine, cover: Coverage,
  clip: number): Promise<string> {
  const want = { width: c.width, height: c.height, seconds: cover.clipS };
  const key = `${shot.id}:${clip}`;
  const made: Awaited<ReturnType<typeof oneTake>>[] =
    c.bought?.get(key) ?? [];
  c.bought?.set(key, made);
  const base = { shot, clip, width: c.width, height: c.height,
    seconds: cover.clipS, fps: c.fps,
    ...(c.fixes?.length ? { fixes: c.fixes } : {}) };
  const most = Math.min(c.maxTakes ?? TAKES_MAX, TAKES_MAX);
  const had = made.length;
  const planned = Math.max(0, Math.min(cover.takes, most) - had);
  made.push(...await together(Array.from({ length: planned },
    (_, i) => () => oneTake(c, { ...base, take: had + i + 1 }))));
  let verdicts = judgeTakes(made, want);
  while (!bestOf(verdicts)) {
    if (made.length >= most) {
      throw new Stop("takes", `${shot.id} clip ${clip + 1}: none of `
        + `${made.length} takes passed; no more are asked for`,
      verdicts.flatMap((v) => v.reasons.map((x) => `take ${v.take}: ${x}`)));
    }
    c.log.add("takes", `${shot.id} clip ${clip + 1}: none of ${made.length}`
      + " takes passed, asking for one more");
    made.push(await oneTake(c, { ...base, take: made.length + 1 }));
    verdicts = judgeTakes(made, want);
  }
  for (const v of verdicts) c.log.add("takes", `${shot.id} clip ${clip + 1}`
    + ` ${note(v)}`);
  const win = bestOf(verdicts) as Verdict;
  c.log.add("choice", `${shot.id} clip ${clip + 1}: kept take ${win.take}`
    + ` of ${made.length}, the sharpest that passed`);
  return win.file;
}

/** Joins clips of one shot and trims to the shot's seconds. */
async function join(files: string[], seconds: number, out: string) {
  const list = `${out}.txt`;
  fs.writeFileSync(list, files.map((f) => `file '${f}'`).join("\n"));
  await ffmpeg(["-f", "concat", "-safe", "0", "-i", list, "-t",
    String(seconds), "-an", "-vf", END_709, "-c:v", "libx264", "-preset",
      "veryfast",
    "-crf", "14", "-pix_fmt", "yuv420p", out]);
}

/** The shot file: its best clips joined to the shot's length. */
export async function makeShot(c: ShotCtx, shot: ShotLine):
Promise<string> {
  const cover = coverShot(shot, c.rate);
  const clips = await together(Array.from({ length: cover.clips },
    (_, i) => () => bestClip(c, shot, cover, i)));
  const out = path.join(c.dir, `${shot.id}.mp4`);
  await join(clips, shot.seconds, out);
  return out;
}
