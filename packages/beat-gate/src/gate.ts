import { applies, hasSound } from "./applies";
import { barFor } from "./bar";
import type { Comparison, Dimension, DimensionResult, GateOptions,
  GateResult, Judge, PieceKind, PieceMeasures, Sample, Size,
  TechnicalResult } from "./types";

const LUFS_MIN = -14;
const LUFS_MAX = -9;

const ofKind = (l: Sample[], k: PieceKind) =>
  l.filter((s) => s.measures.kind === k);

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

function dimension(ours: PieceMeasures, kind: PieceKind, c: Comparison,
  judge: Judge, d: Dimension): DimensionResult {
  const rivals = c.rivals.map((r) => ofKind(r.pieces, kind));
  const bar = barFor(ofKind(c.client, kind), rivals, d);
  if (bar === null) throw new Error(`no bar for ${d}`);
  const all = [...c.client, ...c.rivals.flatMap((r) => r.pieces)];
  const barPiece = all.find((s) => s.id === bar.setBy)!.measures;
  const wonFirst = judge.compare(ours, barPiece, d) === "first";
  const wonSecond = judge.compare(barPiece, ours, d) === "second";
  const o = ours.judged[d];
  const pass = o > bar.value && wonFirst && wonSecond;
  return { dimension: d, pass, bar: bar.value, ours: o,
    setBy: bar.setBy, wonFirst, wonSecond,
    fix: pass ? null : `${d}: ${o} against a bar of ${bar.value} `
      + `set by ${bar.setBy}; ${wonFirst && wonSecond
        ? "raise the score" : "it must win both blind orders"}` };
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

/** Our piece must beat the bar on every dimension that applies. */
export function gate(ours: PieceMeasures, c: Comparison,
  judge: Judge, opts: GateOptions): GateResult {
  const kind = ours.kind;
  const why = missing(c, kind, opts.minRivals ?? 5);
  if (why !== null) {
    return { pass: false, kind, cannotPass: why, dimensions: [],
      technical: [] };
  }
  const dims = applies(kind, ours)
    .map((d) => dimension(ours, kind, c, judge, d));
  const set = [...ofKind(c.client, kind),
    ...c.rivals.flatMap((r) => ofKind(r.pieces, kind))];
  const technicals = technical(ours, kind, set, opts.deliver);
  const pass = dims.every((d) => d.pass)
    && technicals.every((t) => t.pass);
  return { pass, kind, cannotPass: null, dimensions: dims,
    technical: technicals };
}
