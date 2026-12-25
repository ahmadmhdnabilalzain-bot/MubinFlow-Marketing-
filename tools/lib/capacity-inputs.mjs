// The named inputs of the capacity model (W-CAPACITY). No page states
// a generation time (skills/generation-specialist/playbooks/
// queues-and-limits.md), so every wait is an input, written with its
// basis; a measured run replaces a figure here and nowhere else.
import { readFileSync } from "node:fs";
import { SONNET }
  from './claude-pair.mjs';

const limits = JSON.parse(readFileSync(new URL(
  "../../packages/queue/data/vendor-limits.json", import.meta.url),
"utf8"));

/** Anthropic's per-minute row of a tier, as the queue stores it. */
export function modelRow(tier = "build", model = SONNET) {
  const r = limits.rows.find((x) => x.model === model && x.tier === tier);
  if (!r) throw new Error(`no limit row for ${model} at ${tier}`);
  return { requests: r.requests, "input-tokens": r["input-tokens"],
    "output-tokens": r["output-tokens"], readOn: r.readOn };
}

/** What the order's pieces are made of (org/packages.json for
 * package 1; LEDGER 4wn for package 2: 6, 8 and 16 videos split 8/8). */
export const MIX = {
  1: { static: 4, carousel: 4, motion: 4, cinematic: 4 },
  2: { static: 6, carousel: 8, motion: 8, cinematic: 8 },
};

/** Seconds each step waits, as the real vendor or machine would. */
export const WAITS = {
  model: 55, // load-30: mean 55 s a run (docs/plan/load-30.md)
  picture: 25, // assumed: a 4K still of Nano Banana 3 through fal
  clip: 90, // assumed: one 5 s take of Happy Wan 1080p
  voice: 12, // assumed: a spoken line of ElevenLabs
  music: 25, // assumed: a 45 s track
  chromiumStill: 15, // assumed: a template laid and read back
  chromiumMotion: 90, // assumed: a 15 s motion-html render
  shotJoin: 8, // assumed: ffmpeg joins the takes of a 5 s shot
  reelJoin: 60, // assumed: ffmpeg cuts, mixes and exports 45 s
  encode: 45, // assumed: ffmpeg encodes a motion piece
  publish: 1, // the fake publish port: the month is only made
};

/** Which resource each step waits on. */
export const RESOURCE_OF = {
  model: "model", picture: "picture", clip: "video", voice: "voice",
  music: "music", chromiumStill: "chromium", chromiumMotion: "chromium",
  shotJoin: "ffmpeg", reelJoin: "ffmpeg", encode: "ffmpeg",
  publish: "publish",
};

/** Vendor limits (in flight; calls a minute) and a Render instance's
 * machine slots. In-flight figures of Higgsfield and fal are not
 * published (docs/plan/load-30.md): they are inputs to be read from
 * the console before launch. */
export function defaultInputs(tier = "build") {
  return {
    waits: { ...WAITS }, mix: structuredClone(MIX), takesPerShot: 2.5,
    shots: 9, carouselSlides: 4, motionPictures: 2, setupRuns: 3,
    tier, model: modelRow(tier),
    vendors: { model: { inflight: 32 }, picture: { inflight: 12,
      perMin: 120 }, video: { inflight: 10, perMin: 60 },
    voice: { inflight: 10, perMin: 100 }, music: { inflight: 10,
      perMin: 100 }, publish: { inflight: 100 } },
    instances: 1, slotsPerInstance: 4, chromiumPerInstance: 2,
    ffmpegPerInstance: 2,
    /** Orchestrator: steps of agents side by side for one client. */
    orchestratorParallel: 6,
    /** Queue caps by kind for one client (host-prod DEFAULT_KINDS). */
    perClient: { "agent-run": 6, "finish-act": 2 }, perClientAll: 6,
  };
}

/** Units of a resource that may run at once, in all. */
export function capOf(res, inp) {
  if (res === "chromium") return inp.chromiumPerInstance * inp.instances;
  if (res === "ffmpeg") return inp.ffmpegPerInstance * inp.instances;
  return inp.vendors[res]?.inflight ?? 1000;
}
