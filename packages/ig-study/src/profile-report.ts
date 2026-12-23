// The profile study's report for an order (LEDGER 4um): what the
// client made, the posts and reels that were opened, and a bar set
// above the client's page and every competitor's. Pure: it reads the
// accounts the study already made. A profile that could not be read is
// said so with its reason; nothing is guessed in its place.
import type { Account } from "./report";
import type { PieceStudy } from "./piece";
import type { PieceKind } from "./types";

/** One profile of the order: read, or not readable with the reason. */
export interface StudyEntry {
  handle: string; role: "client" | "rival";
  account?: Account; unreadable?: string;
}

export type MetricId = "perWeek" | "reelShare" | "medianLikes"
  | "hookShare" | "medianShots";

/** How far above the best page the bar sits (a fifth). */
export const RAISE = 0.2;
const SHARE_METRICS: MetricId[] = ["reelShare", "hookShare"];
const ORDER: MetricId[] = ["perWeek", "reelShare", "medianLikes",
  "hookShare", "medianShots"];
const WORDS: Record<MetricId, string> = {
  perWeek: "posts a week", reelShare: "share of reels",
  medianLikes: "median likes", hookShare: "videos that change in the "
    + "first 2 seconds", medianShots: "median shots in a video" };

export interface Made {
  handle: string; total: number;
  /** Null where the dates cannot give a rate (under 2 posts). */
  perWeek: number | null;
  byKind: Record<PieceKind, number>;
  recent: { id: string; kind: PieceKind; lead: string }[];
}
export interface Opened {
  handle: string; role: "client" | "rival"; posts: number; reels: number;
  ids: string[];
}
export interface BarLine {
  metric: MetricId; words: string; client: number | null;
  rivalBest: number | null; bar: number;
  /** The bar cannot go above the top of its scale. */
  atCeiling: boolean;
}
export interface ProfileReport {
  made: Made | null; opened: Opened[]; bars: BarLine[];
  unreadable: { handle: string; role: "client" | "rival"; reason: string }[];
  limits: string[];
}

const isFilm = (k: PieceKind) => k === "reel" || k === "motion";
const median = (xs: number[]): number | null => {
  if (!xs.length) return null;
  const s = [...xs].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m]! : (s[m - 1]! + s[m]!) / 2;
};
const lead = (c: string) => c.replace(/\s+/g, " ").trim().slice(0, 60);

function metricsOf(a: Account): Record<MetricId, number | null> {
  const ps = a.pieces;
  const films = ps.filter((p) => isFilm(p.measures.kind));
  const likes = ps.flatMap((p) => p.post.likes === null ? []
    : [p.post.likes]);
  const share = (n: number, of: number) => of ? n / of : null;
  const r = a.findings.rhythm;
  return { perWeek: r.posts >= 2 && r.spanDays > 0 ? r.perWeek : null,
    reelShare: share(films.length, ps.length),
    medianLikes: median(likes),
    hookShare: share(films.filter((p) => p.measures.hookChangeBy2s)
      .length, films.length),
    medianShots: median(films.map((p) => p.measures.shots)) };
}

const best = (xs: (number | null)[]) => {
  const v = xs.filter((x): x is number => x !== null);
  return v.length ? Math.max(...v) : null;
};

/** The bar for one metric: above the best page, or at the top of the
 * scale where the best page is already there. Where no page shows the
 * thing (best 0) the bar is the smallest step, 1. */
export function barFor(metric: MetricId, top: number):
{ bar: number; atCeiling: boolean } {
  if (SHARE_METRICS.includes(metric)) {
    return { bar: Math.min(1, top + RAISE), atCeiling: top >= 1 };
  }
  return { bar: top > 0 ? top * (1 + RAISE) : 1, atCeiling: false };
}

function barLines(client: Account | undefined, rivals: Account[]):
BarLine[] {
  const c = client ? metricsOf(client) : undefined;
  const r = rivals.map(metricsOf);
  const out: BarLine[] = [];
  for (const metric of ORDER) {
    const mine = c ? c[metric] : null;
    const rivalBest = best(r.map((m) => m[metric]));
    const top = best([mine, rivalBest]);
    if (top === null) continue; // nobody shows it: no bar, none guessed
    out.push({ metric, words: WORDS[metric], client: mine, rivalBest,
      ...barFor(metric, top) });
  }
  return out;
}

function madeOf(a: Account): Made {
  const byKind = { reel: 0, motion: 0, carousel: 0, picture: 0 };
  for (const p of a.pieces) byKind[p.measures.kind] += 1;
  const recent = [...a.pieces].sort((x, y) => Date.parse(y.post.takenAt)
    - Date.parse(x.post.takenAt)).slice(0, 5).map((p: PieceStudy) =>
    ({ id: p.post.id, kind: p.measures.kind, lead: lead(p.post.caption) }));
  const r = a.findings.rhythm;
  return { handle: a.handle, total: a.pieces.length, byKind, recent,
    perWeek: r.posts >= 2 && r.spanDays > 0 ? r.perWeek : null };
}

const openedOf = (a: Account): Opened => ({ handle: a.handle,
  role: a.role, ids: a.pieces.map((p) => p.post.id),
  reels: a.pieces.filter((p) => isFilm(p.measures.kind)).length,
  posts: a.pieces.filter((p) => !isFilm(p.measures.kind)).length });

export const LIMITS = ["Only the newest posts of a page are read.",
  "No reach and no comment text are read.",
  "Sound is as heard by the reading model and is unverified."];

/** The report of an order's study. A page with no posts read counts as
 * not readable, whatever the reader said. */
export function buildProfileReport(entries: StudyEntry[]): ProfileReport {
  const readable = entries.filter((e) => e.account
    && e.account.pieces.length > 0);
  const client = readable.find((e) => e.role === "client")?.account;
  const rivals = readable.filter((e) => e.role === "rival")
    .map((e) => e.account!);
  const unreadable = entries.filter((e) => !readable.includes(e))
    .map((e) => ({ handle: e.handle, role: e.role,
      reason: e.unreadable ?? "no posts could be read from this page" }));
  return { made: client ? madeOf(client) : null,
    opened: readable.map((e) => openedOf(e.account!)),
    bars: barLines(client, rivals), unreadable, limits: LIMITS };
}

const num = (x: number | null, share: boolean) => x === null ? "not read"
  : share ? `${Math.round(x * 100)}%`
    : x >= 100 ? String(Math.round(x)) : String(Math.round(x * 10) / 10);

function madeLines(m: Made | null): string[] {
  if (!m) return ["## What the client made", "",
    "The client's page could not be read, so nothing is said about it.", ""];
  const kinds = Object.entries(m.byKind).filter(([, n]) => n > 0)
    .map(([k, n]) => `${n} ${k}${n === 1 ? "" : "s"}`).join(", ");
  return ["## What the client made", "",
    `@${m.handle}: ${m.total} pieces read (${kinds}), ` + (m.perWeek === null
      ? "posting rate not read (too few dated posts)."
      : `${num(m.perWeek, false)} posts a week.`), "",
  ...m.recent.map((r) => `- ${r.id} (${r.kind}): ${r.lead || "no caption"}`),
  ""];
}

function barSection(r: ProfileReport): string[] {
  const out = ["## The bar to beat", ""];
  if (!r.bars.length) return [...out, "No page could be read, so no bar "
    + "is set.", ""];
  if (!r.made) out.push("The client's page was not read: the bar is set "
    + "above the competitors alone.", "");
  for (const b of r.bars) {
    const sh = SHARE_METRICS.includes(b.metric);
    out.push(`- ${b.words}: client ${num(b.client, sh)}, best competitor `
      + `${num(b.rivalBest, sh)}, bar ${num(b.bar, sh)}`
      + (b.atCeiling ? " (the top of the scale; hold it)" : ""));
  }
  return [...out, ""];
}

/** The report as the briefing agent reads it. */
export function profileReportMarkdown(r: ProfileReport): string {
  const lines = ["# Profile study", "", ...madeLines(r.made),
    "## Posts and reels opened", ""];
  for (const o of r.opened) lines.push(`- @${o.handle} (${o.role}): `
    + `${o.posts} posts and ${o.reels} reels opened`);
  lines.push("", ...barSection(r));
  if (r.unreadable.length) {
    lines.push("## Not readable", "");
    for (const u of r.unreadable) lines.push(`- @${u.handle} (${u.role}): `
      + u.reason);
    lines.push("");
  }
  lines.push("## Limits", "", ...r.limits.map((l) => `- ${l}`), "");
  return lines.join("\n");
}
