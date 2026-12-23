// Designed FFmpeg transitions: xfade custom expressions with eased
// progress, joined into one filter script for a run of clips.
import { spawn } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { z } from "zod";
import { Easing, EASINGS, easeExpr } from "./ease";
import { ffLimit } from "../../../tools/lib/ff-limit.mjs";

export const TRANSITIONS = ["fade", "wipeleft", "wiperight",
  "slideleft", "slideright"] as const;

export const Clip = z.object({
  path: z.string().min(1),
  /** Seconds the clip runs for. */
  duration: z.number().positive(),
});
export const Join = z.object({
  type: z.enum(TRANSITIONS).default("fade"),
  duration: z.number().positive().max(3).default(0.5),
  easing: z.enum(EASINGS).default("quadInOut"),
});
export const Plan = z.object({
  clips: z.array(Clip).min(2),
  /** One join between each pair of clips. */
  joins: z.array(Join),
  width: z.number().int().positive().default(1080),
  height: z.number().int().positive().default(1920),
  fps: z.number().positive().default(30),
});
export type PlanInput = z.input<typeof Plan>;
export type TransitionName = (typeof TRANSITIONS)[number];

const PLANE = (n: string) =>
  `ifnot(PLANE,${n}0(%X,%Y),ifnot(PLANE-1,${n}1(%X,%Y),` +
  `ifnot(PLANE-2,${n}2(%X,%Y),${n}3(%X,%Y))))`;
const at = (n: string, x: string, y = "Y") =>
  PLANE(n).replaceAll("%X", `(${x})`).replaceAll("%Y", y);

/** xfade expression text for a transition; E is eased progress 0 to 1. */
export function transitionExpr(type: TransitionName, easing: Easing):
  string {
  const e = easeExpr(easing, "(1-P)");
  switch (type) {
    case "fade": return `A*(1-(${e}))+B*(${e})`;
    case "wipeleft": return `if(gt(X,W*(1-(${e}))),B,A)`;
    case "wiperight": return `if(lt(X,W*(${e})),B,A)`;
    case "slideleft": return slideLeft(`floor(W*(${e}))`);
    case "slideright": return slideRight(`floor(W*(${e}))`);
  }
}

// Both pictures move left together; s is how far they have moved.
function slideLeft(s: string): string {
  return `if(lt(X+${s},W),${at("a", `X+${s}`)},` +
    `${at("b", `X+${s}-W`)})`;
}

function slideRight(s: string): string {
  return `if(gte(X-${s},0),${at("a", `X-${s}`)},` +
    `${at("b", `X-${s}+W`)})`;
}

export function offsets(clips: number[], joins: number[]): number[] {
  const out: number[] = [];
  let run = 0;
  for (let k = 1; k < clips.length; k++) {
    run += clips[k - 1]!;
    const d = joins.slice(0, k).reduce((a, b) => a + b, 0);
    out.push(Math.round((run - d) * 1000) / 1000);
  }
  return out;
}

function checkJoins(p: z.infer<typeof Plan>): void {
  p.joins.forEach((j, k) => {
    const shortest = Math.min(p.clips[k]!.duration,
      p.clips[k + 1]!.duration);
    if (j.duration > shortest) {
      throw new Error("a join is longer than a clip it touches");
    }
  });
}

/** The filter_complex script and the output length in seconds. */
export function buildFilter(input: PlanInput):
  { script: string; length: number } {
  const p = Plan.parse(input);
  if (p.joins.length !== p.clips.length - 1) {
    throw new Error("need one join between each pair of clips");
  }
  const offs = offsets(p.clips.map((c) => c.duration),
    p.joins.map((j) => j.duration));
  checkJoins(p);
  const lines = p.clips.map((_, i) =>
    `[${i}:v]scale=${p.width}:${p.height},setsar=1,fps=${p.fps},` +
    `format=yuv420p,settb=AVTB[v${i}]`);
  let prev = "v0";
  p.joins.forEach((j, k) => {
    const out = k === p.joins.length - 1 ? "out" : `x${k + 1}`;
    const ex = transitionExpr(j.type, j.easing);
    lines.push(`[${prev}][v${k + 1}]xfade=transition=custom:` +
      `duration=${j.duration}:offset=${offs[k]}:expr='${ex}'[${out}]`);
    prev = out;
  });
  const total = p.clips.reduce((a, c) => a + c.duration, 0) -
    p.joins.reduce((a, j) => a + j.duration, 0);
  return { script: lines.join(";\n") + "\n", length: total };
}

export function renderTransitions(input: PlanInput, output: string):
  Promise<void> {
  const p = Plan.parse(input);
  const { script } = buildFilter(p);
  const file = join(mkdtempSync(join(tmpdir(), "vt-")), "graph.txt");
  writeFileSync(file, script);
  const args = ["-y", "-loglevel", "error"];
  for (const c of p.clips) args.push("-i", c.path);
  args.push("-filter_complex_script", file, "-map", "[out]",
    "-pix_fmt", "yuv420p", output);
  return new Promise<void>((resolve, reject) => {
    const f = spawn("ffmpeg", args, ffLimit("ffmpeg", args));
    let err = "";
    f.stderr.on("data", (d) => (err += d));
    f.on("error", reject);
    f.on("close", (code) => code === 0 ? resolve()
      : reject(new Error(`ffmpeg failed: ${err.slice(-400)}`)));
  }).finally(() => rmSync(dirname(file), { recursive: true, force: true }));
}
