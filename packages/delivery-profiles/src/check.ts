// The checker: a file and a profile in, pass or each difference out.
import { measureRate } from "../../../tools/lib/frame-measure.mjs";
import {
  limitsAge, type RateClass,
} from "../../../tools/lib/frame-rate.mjs";
import { measureFile, type Measured } from "./measure";
import {
  containerRules, pixelRules, timeRules, type Finding,
} from "./rules";
import {
  audioRules, imageRules, loudnessRules, videoRules,
} from "./rules-media";
import { SOURCES } from "./sources";
import type { DeliveryProfile, Fact } from "./types";

export type CheckOptions = {
  /** The day of the check (ISO date); today when left out. */
  now?: string;
  /** Rows read longer ago than this say so. Paid: 90; organic: 180. */
  maxAgeDays?: number;
  /** Measure loudness (decodes the sound). On unless false. */
  skipLoudness?: boolean;
  /** The rule 5ai class of a video (frame rate). A video checked
   * without one is refused. */
  rateClass?: RateClass | undefined;
  /** The holds the shot list names, in seconds. */
  holds?: { from: number; to: number }[] | undefined;
};

export type Staleness = {
  readOn: string; ageDays: number; maxAgeDays: number; message: string;
};

export type CheckResult = {
  profile: string;
  ok: boolean;
  /** Where a figure the platform published is broken: a refusal. */
  differences: string[];
  /** Where the product's own choice, or a size to deliver, differs. */
  advice: string[];
  /** What the profile asks and could not be measured in this file. */
  notMeasured: string[];
  stale: Staleness | null;
  /** Told to the team; refuses nothing. */
  warnings?: string[];
  measured: Measured;
};

/** The fact that covers a path: the path itself or its parent. */
export function factFor(p: DeliveryProfile, path: string):
Fact | undefined {
  for (let k = path; ; ) {
    if (p.facts[k]) return p.facts[k];
    const i = k.lastIndexOf(".");
    if (i < 0) return undefined;
    k = k.slice(0, i);
  }
}

/** The oldest day any figure of the profile was read. */
export function readOn(p: DeliveryProfile): string {
  const days = Object.values(p.facts).map((x) =>
    x.src ? SOURCES[x.src]?.readOn : x.on).filter(
    (d): d is string => d !== undefined);
  return days.sort()[0] ?? "1970-01-01";
}

const DAY = 86_400_000;

/** Whether the profile was read longer ago than `maxAgeDays`. */
export function staleness(p: DeliveryProfile, opts: CheckOptions = {}):
Staleness | null {
  const now = opts.now ?? new Date().toISOString().slice(0, 10);
  const max = opts.maxAgeDays ?? (p.paid ? 90 : 180);
  const on = readOn(p);
  const age = Math.floor((Date.parse(now) - Date.parse(on)) / DAY);
  if (age <= max) return null;
  return { readOn: on, ageDays: age, maxAgeDays: max,
    message: `the profile ${p.id} was read on ${on}, ${age} days ago; `
    + `read the platform's pages again (the limit is ${max} days)` };
}

/** A figure the platform published is a refusal. Loudness is held
 * both ways whoever chose the target: a file too quiet or too loud
 * by more than the profile's tolerance is refused. */
const hard = (p: DeliveryProfile, x: Finding) => x.path === "loudness"
  || (!x.path.endsWith(".deliver")
    && factFor(p, x.path)?.status === "published");

const NEEDS_GOP = ["video.closedGop", "video.gopSeconds"] as const;

function unmeasured(p: DeliveryProfile, m: Measured): string[] {
  const out: string[] = [];
  if (m.kind === "video") for (const k of NEEDS_GOP) {
    const key = k.slice(6) as "closedGop" | "gopSeconds";
    if (p.video?.[key] !== undefined) out.push(`${k} (not measured)`);
  }
  if (p.loudness && m.audio && !m.loudness) out.push("loudness");
  if (p.safeZone) out.push("safeZone (the picture's text is not read)");
  if (p.video?.bt709 && m.kind === "video" && m.bt709 === undefined) {
    out.push("video.bt709 (the file does not tag its colour)");
  }
  return out;
}

/** Holds measured facts against a profile. */
export function checkMeasured(m: Measured, p: DeliveryProfile,
  opts: CheckOptions = {}): CheckResult {
  if (m.kind !== p.kind) {
    return { profile: p.id, ok: false, advice: [], notMeasured: [],
      differences: [`the file is ${m.kind === "unknown" ? "not a "
        + "readable " + p.kind : "a " + m.kind}; the profile is for `
        + `a ${p.kind}`], stale: staleness(p, opts), measured: m };
  }
  const found = [...containerRules(m, p), ...pixelRules(m, p),
    ...timeRules(m, p), ...videoRules(m, p), ...imageRules(m, p),
    ...audioRules(m, p), ...loudnessRules(m, p)];
  const differences = found.filter((x) => hard(p, x)).map((x) => x.message);
  return { profile: p.id, ok: differences.length === 0, differences,
    advice: found.filter((x) => !hard(p, x)).map((x) => x.message),
    notMeasured: unmeasured(p, m), stale: staleness(p, opts),
    measured: m };
}

/** Measures a file and holds it against a profile. Call this before
 * a file is uploaded. */
export async function checkFile(file: string, p: DeliveryProfile,
  opts: CheckOptions = {}): Promise<CheckResult> {
  const measured = await measureFile(file);
  const out = checkMeasured(measured, p, opts);
  if (measured.kind !== "video" || p.kind !== "video") return out;
  return withRate(out, file, p, opts);
}

const META = ["instagram", "meta-ads"];

/** What a video without a frame-rate class is told. */
export const NO_CLASS = "no frame-rate class was named: animation, "
  + "cinematic or film";

/** The frame-rate rule on a film, and how old Instagram's figures
 * are (rule 5ai). A Meta ad also asks a fixed rate. */
async function withRate(out: CheckResult, file: string,
  p: DeliveryProfile, opts: CheckOptions): Promise<CheckResult> {
  const cls = opts.rateClass;
  const v = cls ? await measureRate(cls, file, opts.holds) : null;
  const faults = v ? [...v.faults] : [NO_CLASS];
  if (p.platform === "meta-ads" && v && !v.constant) faults.push(
    "Meta ads ask for a fixed frame rate; this one varies");
  const old = META.includes(p.platform) ? limitsAge(opts.now) : "";
  const differences = [...out.differences, ...faults];
  return { ...out, differences, ok: differences.length === 0,
    ...(old ? { warnings: [old] } : {}) };
}
