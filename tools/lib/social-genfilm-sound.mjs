// The sound plan of a generated film (W-CRAFT sfx-music): where the
// accents fall, what the bed is (tempo, bars, length), how voice and
// bed are balanced, and the loudness. Free: no call, no spend, no file
// read.
import { FPS } from './social-genfilm-rules.mjs';

export { FPS };
/** Tempi whose beat is a whole number of frames at 24 fps. */
export const TEMPI = [120, 96, 90, 80, 72];
const MOVE = new RegExp('\\b(whip|pan|push|pull|slide|sweep|swipe|zoom|'
  + 'track|orbit|dolly|crane)', 'i');
const REVEAL = new RegExp('\\b(reveal|logo|price|offer|unveil|launch|'
  + 'finally)', 'i');
const MOODS = { retail: 'Bright modern pop, soft plucks',
  health: 'Calm warm piano and a soft pad',
  property: 'Warm acoustic guitar, soft piano and a light pad',
  cafe: 'Soft lo-fi, warm keys and light brushes',
  app: 'Clean modern electronic, soft pluck',
  heritage: 'Soft oud and frame drum' };

/** The most accents a piece of `total` seconds carries. */
export const accentCap = (total) => total <= 15 ? 5
  : total <= 30 ? 8 : Math.ceil(total / 4);

const barSeconds = (bpm) => 240 / bpm;
const frameOf = (s) => Math.round(s * FPS);

/** Tempo by the cut, or from the sector when the cut is slow. */
export function tempoFor(plan, sector) {
  const avg = plan.total / plan.shots.length;
  if (sector === 'health' || sector === 'property') return avg <= 3 ? 90 : 72;
  return avg <= 1.5 ? 120 : avg <= 3 ? 96 : 90;
}

const bpmOf = (prompt) => Number(/(\d{2,3})\s*bpm/i.exec(prompt ?? '')?.[1])
  || undefined;

/** The bed: tempo, whole bars to the length, and the prompt fitted to
 * the score step: mood, bpm, instrumental only. */
export function bedPlan(film, plan, sector) {
  const asked = bpmOf(film.score?.prompt);
  const whole = !asked || Number.isInteger((FPS * 60) / asked);
  const near = (b) => TEMPI.reduce((x, y) => (Math.abs(y - b)
    < Math.abs(x - b) ? y : x));
  const bpm = asked ? (whole ? asked : near(asked))
    : tempoFor(plan, sector);
  const beats = Math.max(4, Math.round(plan.total * bpm / 60));
  const fit = beats * 60 / bpm;
  const mood = MOODS[sector] ?? MOODS.retail;
  return { bpm, bpmFrom: !asked ? 'the cut' : whole ? 'the score prompt'
      : `the score prompt (${asked}), moved to whole frames`,
    beatFrames: (FPS * 60) / bpm, beats, bars: beats / 4,
    barSeconds: barSeconds(bpm), fitSeconds: fit,
    offFrames: frameOf(plan.total - fit),
    prompt: `${mood}, ${bpm} BPM, instrumental only, builds to a clean `
      + 'stop' };
}

/** The accents of the joins, the riser and the sting. A whoosh within
 * 3 s of another accent is dropped and listed. */
export function cuesOf(plan, bed, sector) {
  const reveal = revealCues(plan, bed, sector), cap = accentCap(plan.total);
  const cues = [], dropped = [];
  const near = (t) => [...cues, ...reveal].some((c) => c.kind !== 'sting'
    && Math.abs(c.at - t) < 3);
  let t = 0;
  plan.shots.forEach((s, i) => {
    const next = plan.shots[i + 1];
    t += s.seconds;
    if (!next || !MOVE.test(next.scene)) return;
    if (near(t) || cues.length + reveal.length >= cap + 1) {
      dropped.push({ kind: 'whoosh', at: t, why: 'spacing' });
      return;
    }
    cues.push({ kind: 'whoosh', at: t, frame: frameOf(t), seconds: 0.4 });
  });
  return { cues: [...cues, ...reveal].sort((x, y) => x.at - y.at), dropped };
}

const hasReveal = (plan, sector) => plan.shots.length > 1
  && REVEAL.test(plan.shots.at(-1).scene) && sector !== 'health';

function revealCues(plan, bed, sector) {
  const lastShot = plan.shots.at(-1), at = plan.total - lastShot.seconds;
  const out = [];
  if (hasReveal(plan, sector)) {
    const len = plan.total <= 10 ? 1.2 : bed.barSeconds;
    out.push({ kind: 'riser', at: at - len, seconds: len,
      frame: frameOf(at - len) },
    { kind: 'impact', at, frame: frameOf(at) - 2, seconds: 0.6 });
  }
  out.push({ kind: 'sting', at: plan.total - 1, seconds: 1,
    frame: frameOf(plan.total - 1) });
  return out;
}

/** The balance of voice and bed, and the loudness. */
export function mixPlan(plan) {
  const spoken = plan.shots.some((s) => s.spoken);
  return { kind: spoken ? 'voice-led' : 'music-led',
    ...(spoken ? { gapInSpeechDb: 12, duckDb: 8, rampDownFrames: 4,
      rampUpFrames: 18 } : {}),
    loudness: { targetLufs: -14, maxTruePeakDb: -1, toleranceLu: 2 } };
}

/** The whole plan. `sector` is retail, health, property, cafe, app or
 * heritage; any other word falls back to the retail mood. */
export function soundPlan(film, plan, { sector } = {}) {
  const bed = bedPlan(film, plan, sector);
  const { cues, dropped } = cuesOf(plan, bed, sector);
  const mix = mixPlan(plan);
  const sp = { fps: FPS, total: plan.total, sector, cap: accentCap(
    plan.total), bed, cues, dropped, mix, soundOff: { captions: 'required' } };
  sp.faults = planFaults(sp, film);
  return sp;
}

/** Why a sound plan does not hold; [] when it does. Free. */
export function planFaults(sp, film = {}) {
  const out = [];
  const score = film.score?.prompt;
  if (score !== undefined && !/instrumental/i.test(score)) out.push(
    'the score prompt does not say "instrumental only"');
  if (score !== undefined && !bpmOf(score)) out.push(
    'the score prompt names no tempo; the grid cannot be planned');
  if (!TEMPI.includes(sp.bed.bpm) && !Number.isInteger(sp.bed.beatFrames)) {
    out.push(`${sp.bed.bpm} bpm is not a whole number of frames a `
      + 'beat; cuts will round');
  }
  if (Math.abs(sp.bed.offFrames) > 1) out.push(`${sp.bed.bpm} bpm `
    + `is ${sp.bed.beats} beats, ${sp.bed.offFrames} frames from the `
    + "film's end; change the bpm, not the film");
  const accents = sp.cues.filter((c) => c.kind !== 'sting').length;
  if (accents > sp.cap) out.push(`${accents} accents; ${sp.cap} is `
    + 'the most');
  if (sp.sector === 'health' && sp.cues.some((c) => c.kind === 'riser'
    || c.kind === 'impact')) out.push('no riser or impact in health');
  return out;
}

/** One readable block for the plan record or the order step. */
export function soundText(sp) {
  const cues = sp.cues.map((c) => `${c.kind} at ${c.at.toFixed(1)} s `
    + `(frame ${c.frame})`).join('; ');
  return `Sound plan (${sp.mix.kind}, bed ${sp.bed.bpm} bpm, ${sp.bed.beats} `
    + `beats = ${sp.bed.fitSeconds.toFixed(1)} s of ${sp.total} s; target `
    + `${sp.mix.loudness.targetLufs} LUFS): ${cues}.`
    + `${sp.dropped.length ? ` Dropped for spacing: ${
      sp.dropped.map((d) => `${d.kind} at ${d.at.toFixed(1)} s`).join(', ')
    }.` : ''}${sp.faults.length ? ` Faults: ${
      sp.faults.join(' | ')}.` : ''}`;
}
