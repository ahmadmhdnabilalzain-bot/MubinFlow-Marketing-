import { applies, hasSound } from "./applies";
import { barFor } from "./bar";
import type { Comparison, Dimension, DimensionResult, GateOptions,
  GateResult, Judge, Piece, PieceKind, PieceMeasures, Sample, Size,
  TechnicalResult } from "./types";

const LUFS_MIN = -14;
const LUFS_MAX = -9;

/** A story is gone in a day, so no rival story can be studied: it is
 * held to the bar of the rivals' pictures, the nearest designed still. */
const barKind = (k: PieceKind): PieceKind => (k === "story" ? "picture" : k);
const ofKind = (l: Sample[], k: PieceKind) =>
  l.filter((s) => s.measures.kind === barKind(k));

function missing(c: Comparison, kind: PieceKind, min: number)
  : string | null {
  const live = c.rivals.filter((r) => r.pieces.length > 0);
  if (c.client.length === 0) return "no measures for the client";
  if (live.length < min) {
    return `rival data for ${live.length} of ${min} rivals`;
  }
  const n = ofKind(c.client, kind).length
    + live.reduce((t, r) => t + ofKind(r.pieces, kind).length, 0);
  return n === 0 ? `no ${kind} pieces to compare with` : null;
}

async function dimension(ours: Piece, kind: PieceKind, c: Comparison,
  judge: Judge, d: Dimension): Promise<DimensionResult> {
  const rivals = c.rivals.map((r) => ofKind(r.pieces, kind));
  const bar = barFor(ofKind(c.client, kind), rivals, d);
  if (bar === null) throw new Error(`no bar for ${d}`);
  const all = [...c.client, ...c.rivals.flatMap((r) => r.pieces)];
  const barPiece = all.find((s) => s.id === bar.setBy)!;
  const o = ours.measures.judged[d];
  // The measured score is a floor; the judge decides above it.
  const asked = o > bar.value;
  const wonFirst = asked
    && (await judge.compare(ours, barPiece, d)) === "first";
  const wonSecond = asked
    && (await judge.compare(barPiece, ours, d)) === "second";
  const pass = wonFirst && wonSecond;
  return { dimension: d, pass, bar: bar.value, ours: o,
    setBy: bar.setBy, wonFirst, wonSecond, judged: asked,
    fix: pass ? null : `${d}: ${o} against a bar of ${bar.value} `
      + `set by ${bar.setBy}; ${!asked ? "raise the score"
        : "it must win both blind orders"}` };
}

const tech = (measure: TechnicalResult["measure"], pass: boolean,
  ours: number | null, needed: string, fix: string): TechnicalResult =>
  ({ measure, pass, ours, needed, fix: pass ? null : fix });

function size(ours: PieceMeasures, d: Size): TechnicalResult {
  const pass = ours.width === d.w && ours.height === d.h;
  const above = ours.width > d.w || ours.height > d.h;
  return tech("size", pass, ours.width, `exactly ${d.w}x${d.h}`,
    above ? `export at ${d.w}x${d.h}: the network compresses a `
      + "larger file, so extra resolution earns nothing"
      : `export at ${d.w}x${d.h}`);
}

function technical(ours: PieceMeasures, kind: PieceKind,
  set: Sample[], d: Size): TechnicalResult[] {
  const best = Math.max(0, ...set.map((s) => s.measures.sharpness));
  const out = [
    tech("sharpness", ours.sharpness >= best, ours.sharpness,
      `at least ${best}`, "re-render sharper or fix focus"),
    size(ours, d),
  ];
  if (hasSound(kind, ours)) {
    const l = ours.lufs;
    out.push(tech("loudness", l !== null && l >= LUFS_MIN
      && l <= LUFS_MAX, l, `${LUFS_MIN} to ${LUFS_MAX} LUFS`,
    "master the audio into -14 to -9 LUFS"));
  }
  return out;
}

/** Our piece must beat the bar on every dimension that applies: the
 * measured score above the bar (the floor), then the judge, blind,
 * in both orders. A judge that fails means the gate cannot pass. */
export async function gate(ours: Piece, c: Comparison, judge: Judge,
  opts: GateOptions): Promise<GateResult> {
  const m = ours.measures, kind = m.kind;
  const no = (why: string): GateResult => ({ pass: false, kind,
    cannotPass: why, dimensions: [], technical: [] });
  const why = missing(c, kind, opts.minRivals ?? 5);
  if (why !== null) return no(why);
  const dims: DimensionResult[] = [];
  try {
    // One at a time: a failed judge stops the paid calls.
    for (const d of applies(kind, m)) {
      dims.push(await dimension(ours, kind, c, judge, d));
    }
  } catch (e) {
    return no(`the judge failed: ${(e as Error).message}`);
  }
  const set = [...ofKind(c.client, kind),
    ...c.rivals.flatMap((r) => ofKind(r.pieces, kind))];
  const technicals = technical(m, kind, set, opts.deliver);
  const pass = dims.every((d) => d.pass)
    && technicals.every((t) => t.pass);
  return { pass, kind, cannotPass: null, dimensions: dims,
    technical: technicals };
}
