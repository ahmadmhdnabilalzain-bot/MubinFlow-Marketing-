// M7: holds motion to a declared level, 1 to 4. The numbers are in
// level-table.ts; this file reads motion facts and returns refusals.
import {
  LEVEL_MIN, LEVEL_RULES, REST_FILE, type Level, type Rule,
} from './level-table';

export type { Level } from './level-table';

/** What is known about one piece of motion. Every field is optional. */
export interface MotionFact {
  /** What moves, as it should read in a refusal. */
  readonly subject: string;
  readonly isText?: boolean;
  readonly travelPx?: number;
  /** Fraction: 0.043 is 4.3 per cent. */
  readonly overshoot?: number;
  readonly staggerStepFrames?: number;
  readonly staggerSpreadFrames?: number;
  /** The stagger runs over single characters (Latin only). */
  readonly perCharacter?: boolean;
  readonly parallaxShare?: number;
  readonly scalePopShare?: number;
  readonly squash?: boolean;
  readonly fullFrameScalePerSecond?: number;
  readonly fullFrameRotation?: boolean;
  readonly stepPxPerFrame?: number;
  readonly frameWidthPx?: number;
  readonly blurred?: boolean;
  /** Frames (from 0) at which a flash happens. */
  readonly flashFrames?: readonly number[];
  readonly crawlPxPerFrame?: number;
  readonly textScalePer12Frames?: number;
  readonly holdFrames?: number;
  readonly motionShare?: number;
  /** Frames the text is at rest before its reading time starts. */
  readonly restFramesBeforeReading?: number;
}

export interface Finding {
  readonly rule: string;
  readonly subject: string;
  readonly value: number;
  readonly limit: number;
  readonly file: string;
  readonly sentence: string;
}

export interface Verdict {
  readonly ok: boolean;
  readonly level: Level;
  readonly findings: Finding[];
  readonly refusals: string[];
}

const FPS = 30;

function maxInWindow(frames: readonly number[], window: number): number {
  const f = [...frames].sort((a, b) => a - b);
  let best = 0;
  f.forEach((start, i) => {
    let n = 0;
    while (f[i + n] !== undefined && (f[i + n] as number) - start < window) n++;
    best = Math.max(best, n);
  });
  return best;
}

function staggerFields(f: MotionFact): Record<string, number> {
  const out: Record<string, number> = {};
  const step = f.staggerStepFrames;
  const spread = f.staggerSpreadFrames;
  const [s1, s2] = f.perCharacter
    ? ['charStaggerStepFrames', 'charStaggerSpreadFrames']
    : ['staggerStepFrames', 'staggerSpreadFrames'];
  if (step !== undefined) out[s1 as string] = step;
  if (spread !== undefined) out[s2 as string] = spread;
  return out;
}

const COPIED = ['travelPx', 'parallaxShare', 'scalePopShare',
  'fullFrameScalePerSecond', 'crawlPxPerFrame', 'textScalePer12Frames',
  'motionShare'] as const;

/** The values the table reads: given fields plus derived ones. */
export function derive(f: MotionFact, fps = FPS): Record<string, number> {
  const v: Record<string, number> = staggerFields(f);
  for (const k of COPIED) if (f[k] !== undefined) v[k] = f[k] as number;
  if (f.overshoot !== undefined) {
    v[f.isText ? 'textOvershoot' : 'overshoot'] = f.overshoot;
  }
  if (f.squash !== undefined) v.squash = f.squash ? 1 : 0;
  if (f.fullFrameRotation !== undefined) {
    v.fullFrameRotation = f.fullFrameRotation ? 1 : 0;
  }
  if (f.stepPxPerFrame !== undefined && f.frameWidthPx) {
    v[f.blurred ? 'stepShareBlurred' : 'stepShare'] =
      f.stepPxPerFrame / f.frameWidthPx;
  }
  if (f.flashFrames) {
    v.flashesInAnySecond = maxInWindow(f.flashFrames, fps);
    v.flashPerTwoSeconds = maxInWindow(f.flashFrames, 2 * fps);
  }
  if (f.holdFrames !== undefined) {
    v.stutterHold = f.holdFrames >= 1 && f.holdFrames <= 3 ? 1 : 0;
  }
  return v;
}

const pct = (r: Rule, x: number): string => {
  const n = Number((x * r.scale).toFixed(2));
  const unit = n === 1 && r.unit.endsWith('s') ? r.unit.slice(0, -1) : r.unit;
  return `${n}${unit}`;
};

function sentence(r: Rule, f: MotionFact, v: number, lim: number, l: Level) {
  if (r.id === 'squash' || r.id === 'full-rotation') {
    return `${f.subject}: ${r.label} is not allowed at motion level ${l} `
      + `(${r.file}).`;
  }
  if (r.id === 'stutter-hold') {
    return `${f.subject}: a hold of ${f.holdFrames} frames between moves `
      + `reads as a stutter; use 0 or at least 4 (${r.file}).`;
  }
  return `${f.subject}: ${r.label} is ${pct(r, v)}, over the limit of `
    + `${pct(r, lim)} at motion level ${l} (${r.file}).`;
}

function restFinding(f: MotionFact, l: Level): Finding | null {
  const v = f.restFramesBeforeReading;
  if (v === undefined || v >= (LEVEL_MIN['rest-before-reading'] as number)) {
    return null;
  }
  return {
    rule: 'rest-before-reading', subject: f.subject, value: v, limit: 0,
    file: REST_FILE,
    sentence: `${f.subject}: still moving when its reading time begins `
      + `(${-v} frames short of rest) at motion level ${l} (${REST_FILE}).`,
  };
}

/** Checks facts against a level. A refusal is a sentence a person reads. */
export function checkLevel(
  level: Level, facts: readonly MotionFact[], fps = FPS,
): Verdict {
  if (![1, 2, 3, 4].includes(level)) throw new RangeError('level is 1 to 4');
  const findings: Finding[] = [];
  for (const f of facts) {
    const v = derive(f, fps);
    for (const r of LEVEL_RULES) {
      const x = v[r.field];
      const lim = r.max[level];
      if (x === undefined || lim === null || x <= lim + 1e-9) continue;
      findings.push({
        rule: r.id, subject: f.subject, value: x, limit: lim, file: r.file,
        sentence: sentence(r, f, x, lim, level),
      });
    }
    const rest = restFinding(f, level);
    if (rest) findings.push(rest);
  }
  return {
    ok: findings.length === 0, level, findings,
    refusals: findings.map((x) => x.sentence),
  };
}
