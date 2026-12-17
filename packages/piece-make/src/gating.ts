// The beat gate: the finished piece measured, scored by the judge, and
// put against the reference dossiers at the network's exact size.
import { deliverFor, gate, type GateResult, type PieceMeasures }
  from "@payroll/marketing-beat-gate";
import { measureLoudness } from "@payroll/marketing-audio-check";
import type { PieceSpec } from "@payroll/marketing-spec-cost";
import { grayFrames, probe } from "./ff";
import { measureStill, measureTake } from "./measure";
import { isArabic } from "./readback";
import type { Refs, Seams } from "./types";

const W = 108;

/** The picture changes inside the first two seconds (a hook). */
async function hookChanges(file: string, h: number): Promise<boolean> {
  const f = await grayFrames(file, W, h, 2, { seconds: 2 });
  if (f.length < 2) return false;
  let d = 0;
  for (let i = 0; i < f[0]!.length; i++) d += Math.abs(f[0]![i]! - f[1]![i]!);
  return d / f[0]!.length > 2;
}

export async function measuresOf(spec: PieceSpec, files: string[],
  seams: Seams): Promise<PieceMeasures> {
  const still = spec.kind === "carousel" || spec.kind === "picture"
    || spec.kind === "story";
  const first = files[0] as string;
  const m = still ? await measureStill(first) : await measureTake(first);
  const p = await probe(first);
  const lufs = still ? null : (await measureLoudness(first)).lufs;
  const texts = spec.beats.map((b) => b.text).filter(Boolean);
  const base: PieceMeasures = { kind: spec.kind,
    durationS: still ? null : p.seconds, width: m.width, height: m.height,
    shots: still ? files.length : spec.beats.length,
    cutsPerMin: still ? null : (spec.beats.length - 1) / (p.seconds / 60),
    transitionKinds: still ? [] : ["cut"],
    voice: spec.voice ? "synthetic" : "none", music: spec.music, lufs,
    textOnScreen: texts.length > 0, arabicText: texts.some(isArabic),
    hookChangeBy2s: still ? true : await hookChanges(first,
      Math.round(W * m.height / m.width / 2) * 2),
    sharpness: m.sharpness, motion: m.motion, effects: still ? []
      : ["sound effects at the cuts"],
    judged: { visual: 0, transitions: 0, voice: 0, effects: 0,
      animation: 0, hook: 0, cover: 0 } };
  return { ...base, judged: seams.judge.score(base, first) };
}

export function gateOf(m: PieceMeasures, files: string[], refs: Refs,
  seams: Seams): Promise<GateResult> {
  const deliver = deliverFor(refs.network);
  if (!deliver) throw new Error(`${refs.network} states no delivered size`);
  return gate({ measures: m, evidence: { files, stills: [] } },
    refs.comparison, seams.judge, { deliver });
}

/** The fix list of a gate that refused: every fix it gave. */
export function fixesOf(g: GateResult): string[] {
  return [...(g.cannotPass ? [g.cannotPass] : []),
    ...g.dimensions.flatMap((d) => d.fix ? [d.fix] : []),
    ...g.technical.flatMap((t) => t.fix ? [`${t.measure}: ${t.fix}`]
      : [])];
}
