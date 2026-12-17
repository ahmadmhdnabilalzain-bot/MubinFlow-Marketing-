// The measured side of the four aspects a still cannot score (LEDGER
// 4nt, 4nu): motion, interaction, speed and the phone. Code measures
// first and caps what a model may say: a dead stop, an overflow or a
// slower load is a fact, not an opinion. For ours an unknown fact is a
// zero (it must be measured); for a reference an unknown fact is not
// held against it, because we hold only what the evidence holds.
const round1 = (n: number) => Math.round(n * 10) / 10;
const clamp = (n: number) => round1(Math.min(10, Math.max(0, n)));

/** What the motion checks of video-tools say of one recording. */
export type MarketingMotionFacts = { fps: number; frames: number;
  pops: number; deadStops: number; stepping: number;
  /** Seconds to the first movement; null when nothing moves. */
  firstMoveS: number | null;
  /** Share of frame steps that move the picture, 0 to 1. */
  moveShare: number };

/** The most a recording can score on what was measured. */
export function marketingMotionCap(f: MarketingMotionFacts): number {
  if (f.firstMoveS === null || f.moveShare === 0) return 2;
  const late = f.firstMoveS > 3 ? 1 : 0;
  return clamp(10 - 2 * f.deadStops - 2 * f.stepping - 3 * f.pops - late);
}

/** Why a recording is held against the motion cap, in words. */
export function marketingMotionWhy(f: MarketingMotionFacts): string[] {
  const out: string[] = [];
  if (f.firstMoveS === null) out.push("nothing moves");
  if (f.deadStops > 0) out.push(`${f.deadStops} dead stop(s)`);
  if (f.stepping > 0) out.push(`${f.stepping} stepped move(s)`);
  if (f.pops > 0) out.push(`${f.pops} pop(s)`);
  if ((f.firstMoveS ?? 0) > 3) out.push("first move after 3 seconds");
  return out;
}

/** Lab figures of one page's first load. */
export type MarketingSpeedMeasure = { loadMs: number | null;
  lcpMs: number | null; kb: number | null; cls: number | null };

const num = (m: RegExpExecArray | null, k = 1) => m ? Number(m[k]) : null;

/** The figures the evidence's speed notes hold, as prose such as
 * "Home loaded in 787 ms, largest paint at 6624 ms, 917 KB moved". */
export function marketingParseSpeedNotes(notes: unknown):
  MarketingSpeedMeasure {
  const t = (Array.isArray(notes) ? notes.flat() : [notes]).join(" ");
  const size = /(\d+(?:\.\d+)?)\s*(KB|MB)\s+moved/i.exec(t);
  const secs = /(?:ready|loaded) in about (\d+(?:\.\d+)?) seconds?/i
    .exec(t);
  const ms = num(/loaded in (\d+)\s*ms/i.exec(t));
  return { loadMs: ms ?? (secs ? Number(secs[1]) * 1000 : null),
    lcpMs: num(/largest paint at (\d+)\s*ms/i.exec(t)),
    kb: size ? Math.round(Number(size[1]) * (/mb/i.test(size[2] ?? "")
      ? 1024 : 1)) : null,
    cls: num(/layout shift (?:of )?(\d*\.?\d+)/i.exec(t)) };
}

export const MARKETING_SPEED_KEYS = ["kb", "lcpMs", "cls"] as const;
type SpeedKey = typeof MARKETING_SPEED_KEYS[number];
/** Layout shift is tiny: it is compared with this much slack. */
const CLS_SLACK = 0.01;

const worse = (k: SpeedKey, ours: number, best: number) =>
  k === "cls" ? ours > best + CLS_SLACK : ours > best;
const ratio = (k: SpeedKey, v: number, best: number) => k === "cls"
  ? Math.min(1, (best + 0.05) / (v + 0.05)) : Math.min(1, best / v);

export type MarketingSpeedResult = { ours: number | null;
  refs: Record<string, number | null>; worse: string[];
  unmeasured: string[] };

/** Speed from the figures: each reference and ours is scored by its
 * worst ratio to the best reference figure (first load bytes, largest
 * paint, layout shift). A figure of ours worse than the best reference
 * figure holds ours below the best reference score; a figure the
 * references have and ours lacks leaves ours unscored. */
export function marketingSpeedScores(ours: MarketingSpeedMeasure | null,
  refs: Record<string, MarketingSpeedMeasure | null>):
  MarketingSpeedResult {
  const ids = Object.keys(refs);
  const best: Partial<Record<SpeedKey, number>> = {};
  for (const k of MARKETING_SPEED_KEYS) {
    const v = ids.map((id) => refs[id]?.[k] ?? null)
      .filter((x): x is number => x !== null);
    if (v.length > 0) best[k] = Math.min(...v);
  }
  const keys = MARKETING_SPEED_KEYS.filter((k) => best[k] !== undefined);
  const score = (m: MarketingSpeedMeasure | null) => {
    const r = keys.flatMap((k) => m?.[k] != null
      ? [ratio(k, m[k] as number, best[k] as number)] : []);
    return r.length === 0 ? null : clamp(10 * Math.min(...r));
  };
  const out: MarketingSpeedResult = { ours: score(ours), worse: [],
    refs: Object.fromEntries(ids.map((id) => [id, score(refs[id] ?? null)])),
    unmeasured: keys.filter((k) => ours?.[k] == null) };
  out.worse = keys.filter((k) => ours?.[k] != null
    && worse(k, ours[k] as number, best[k] as number));
  const hi = Math.max(-1, ...Object.values(out.refs).filter(
    (x): x is number => x !== null));
  if (out.unmeasured.length > 0) out.ours = null;
  else if (out.worse.length > 0 && out.ours !== null && hi >= 0) {
    out.ours = Math.min(out.ours, clamp(hi - 0.1));
  }
  return out;
}

/** What visual-probe holds of hover, focus and the menu. */
export type MarketingInteractionFacts = { hover: boolean | null;
  focus: boolean | null; menu: boolean | null;
  transitions: number | null };

/** Interaction from the facts: hover change 4, menu opens 3, focus
 * state 2, transitions 1. Unknown counts for a reference, never ours. */
export function marketingInteractionScore(f: MarketingInteractionFacts,
  ours: boolean): number {
  const got = (v: boolean | null, n: number) => v === true
    || (v === null && !ours) ? n : 0;
  return clamp(got(f.hover, 4) + got(f.menu, 3) + got(f.focus, 2)
    + ((f.transitions ?? (ours ? 0 : 1)) > 0 ? 1 : 0));
}

/** What the phone shows at one width. */
export type MarketingPhoneWidth = { width: number; overflow: boolean;
  targets: number; smallTargets: number; minFontPx: number;
  bodyFontPx: number; headline: boolean; action: boolean };
export type MarketingPhoneFacts = { widths: MarketingPhoneWidth[] };
/** Widths ours must be measured at (LEDGER 4nt). */
export const MARKETING_PHONE_WIDTHS = [390, 360] as const;
export const MARKETING_TAP_MIN_PX = 44;

/** What at one width falls short, in words. */
export function marketingPhoneWhy(w: MarketingPhoneWidth): string[] {
  const at = `${w.width}`;
  const out: string[] = [];
  if (w.overflow) out.push(`${at}: scrolls sideways`);
  if (w.smallTargets > 0) out.push(`${at}: ${w.smallTargets} of `
    + `${w.targets} tap targets under ${MARKETING_TAP_MIN_PX} px`);
  if (w.minFontPx < 12) out.push(`${at}: type as small as `
    + `${w.minFontPx} px`);
  if (w.bodyFontPx < 16) out.push(`${at}: body type ${w.bodyFontPx} px`);
  if (!w.headline) out.push(`${at}: first screen has no main message`);
  if (!w.action) out.push(`${at}: first screen has no action`);
  return out;
}

const penalty = (w: MarketingPhoneWidth) => (w.overflow ? 4 : 0)
  + Math.min(4, w.smallTargets * 0.5) + (w.minFontPx < 12 ? 2 : 0)
  + (w.bodyFontPx < 16 ? 1 : 0) + (w.headline ? 0 : 3) + (w.action ? 0 : 3);

/** The most the phone can score on what was measured; null when ours
 * was not measured at every width asked. */
export function marketingPhoneCap(f: MarketingPhoneFacts | null):
  number | null {
  const at = MARKETING_PHONE_WIDTHS.map((x) => f?.widths.find(
    (w) => w.width === x));
  if (at.some((w) => w === undefined)) return null;
  return clamp(10 - Math.max(...at.map((w) => penalty(w!))));
}
