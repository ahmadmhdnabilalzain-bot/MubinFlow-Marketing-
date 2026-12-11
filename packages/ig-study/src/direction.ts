// The "direction" of an account, built from its dossiers: what it
// does best per kind, what it never does, and the bar to beat.
import { EFFECT_KINDS } from "@payroll/marketing-viewer-av";
import type { PieceDossier } from "./dossier-types";
import type { PieceKind } from "./types";

const KINDS: PieceKind[] = ["reel", "motion", "carousel", "picture"];

/** Mean of the available ratios to the account's median. */
export function pull(d: PieceDossier): number | null {
  const r = [d.results.views, d.results.likes, d.results.comments]
    .map((x) => x.vsMedian).filter((x): x is number => x !== null);
  return r.length ? r.reduce((a, b) => a + b, 0) / r.length : null;
}

export interface Direction {
  best: { kind: PieceKind; id: string; pull: number; hook: string;
    shots: number; worksWell: string[] }[];
  never: string[];
  bar: { id: string; kind: PieceKind; pull: number; shots: number;
    lufs: number | null; hook: string }[];
}

const byPull = (a: PieceDossier, b: PieceDossier) =>
  (pull(b) ?? -1) - (pull(a) ?? -1);

export function direction(ds: PieceDossier[]): Direction {
  const best = KINDS.flatMap((kind) => {
    const top = ds.filter((d) => d.what.kind === kind
      && pull(d) !== null).sort(byPull)[0];
    return top ? [{ kind, id: top.reference.postId, pull: pull(top)!,
      hook: top.hook.firstTwoSeconds ?? "unknown",
      shots: top.structure.length, worksWell: top.worksWell }] : [];
  });
  const used = new Set(ds.flatMap((d) => d.effects.map((e) => e.kind)));
  const never = [...EFFECT_KINDS.filter((k) => !used.has(k))
    .map((k) => `effect: ${k}`),
  ...KINDS.filter((k) => !ds.some((d) => d.what.kind === k))
    .map((k) => `kind: ${k}`),
  ...(ds.some((d) => d.sound.voice.kind !== "none") ? []
    : ["a voice in any piece"]),
  ...(ds.some((d) => d.sound.music.bpm !== null
    && (d.sound.music.cutsOnBeat ?? 0) >= 0.5) ? []
    : ["cuts landing on the beat"])];
  const bar = ds.filter((d) => pull(d) !== null).sort(byPull).slice(0, 3)
    .map((d) => ({ id: d.reference.postId, kind: d.what.kind,
      pull: pull(d)!, shots: d.structure.length, lufs: d.sound.lufs,
      hook: d.hook.firstTwoSeconds ?? "unknown" }));
  return { best, never, bar };
}

const x2 = (n: number) => `${Math.round(n * 100) / 100}x`;

export function directionLines(ds: PieceDossier[]): string[] {
  const d = direction(ds);
  const out = ["", "## Direction", "", "### What it does best, per kind", ""];
  out.push(...(d.best.length ? d.best.map((b) =>
    `- ${b.kind}: ${b.id} (${x2(b.pull)} the median), ${b.shots} shots; `
    + `hook: ${b.hook}`) : ["- no piece has results to rank"]));
  out.push("", "### What it never does", "");
  out.push(...(d.never.length ? d.never.map((n) => `- ${n}`) : ["- none"]));
  out.push("", "### The bar to beat", "");
  out.push(...(d.bar.length ? d.bar.map((b) =>
    `- ${b.id} (${b.kind}): ${x2(b.pull)} the median, ${b.shots} shots, `
    + `loudness ${b.lufs ?? "unknown"} LUFS; hook: ${b.hook}`)
    : ["- no piece has results to rank"]));
  return out;
}
