// From the records to what the screen shows. The path, the actual and
// the standing are the engine's; this file only lays them side by side.
import type { MarketingAlarm, MarketingDailyReading,
  MarketingTargetRow } from "@payroll/contract";
import {
  marketingActualRate, marketingFigureOfMeasure, marketingStanding,
  marketingTargetPath, MARKETING_WEEK_MIN_DAYS,
} from "@payroll/engine/marketing";
import { marketingNeedsGoOn } from "@payroll/marketing/marketing";
import {
  scrubForClient, type AlarmCard, type FiguresView, type PostCard,
  type ReadingRow, type Span, type Standing, type TargetCard,
  type TargetDay, type UnreadDay,
} from "../../client/figures";
import { compareCards, pacingCards } from "./figures-compare";
import { dayPlus, type Loaded } from "./figures-load";

export type Audience = "client" | "operator";

const given = (v: unknown) => typeof v === "number" ? v : null;

function seriesOf(row: MarketingTargetRow, startsOn: string, today: string,
  span: Span, days: MarketingDailyReading[]): TargetDay[] {
  const figure = marketingFigureOfMeasure(row.measure);
  const lines = new Map(marketingTargetPath(row, startsOn).lines
    .map((l) => [l.day, l]));
  return Array.from({ length: span }, (_, i) => {
    const day = dayPlus(today, i - span + 1);
    const a = figure ? marketingActualRate(days, figure,
      dayPlus(day, -6), day, MARKETING_WEEK_MIN_DAYS).value : null;
    const l = lines.get(day);
    return { day, low: l?.low ?? null, high: l?.high ?? null, actual: a };
  });
}

function targetCard(row: MarketingTargetRow, l: Loaded, today: string,
  span: Span): TargetCard {
  const days = l.days.get(row.platform) ?? [];
  const live = marketingStanding(row, l.startsOn, today, days);
  const kept = l.standings.find((s) => s.platform === row.platform
    && s.measure === row.measure);
  const s = kept ?? live;
  const base = "noReading" in row.baseline ? null : row.baseline.value;
  const pair = (k: "d30" | "d60" | "d90"): [number, number] =>
    [row.low[k], row.high[k]];
  return { key: `${row.platform}/${row.measure}`, platform: row.platform,
    measure: row.measure, unit: row.unit, standing: s.standing,
    actual: s.actual, pathLow: s.pathLow, pathHigh: s.pathHigh,
    ...(l.startsOn ? { since: l.startsOn } : {}),
    baseline: base, reason: s.reason,
    steps: base === null ? null : { d30: pair("d30"), d60: pair("d60"),
      d90: pair("d90") },
    series: seriesOf(row, l.startsOn, today, span, days) };
}

function unreadOf(l: Loaded, today: string, span: Span): UnreadDay[] {
  const out: UnreadDay[] = [];
  for (const [platform, days] of l.days) {
    const by = new Map(days.map((d) => [d.day, d]));
    for (let i = 1; i <= span; i++) {
      const day = dayPlus(today, -i);
      const d = by.get(day);
      if (d?.state === "read") continue;
      out.push({ day, platform, why: d ? "failed" : "none",
        ...(d?.failure ? { reason: d.failure.reason } : {}) });
    }
  }
  return out.sort((a, b) => a.day < b.day ? 1 : -1);
}

const clean = (a: Audience, t: string, rivals: string[]) =>
  a === "operator" ? t : scrubForClient(t, rivals);

function postsOf(l: Loaded, a: Audience, today: string,
  span: Span): PostCard[] {
  const from = dayPlus(today, -span);
  const ids = [...new Set(l.marks.filter((m) => m.postedAt.slice(0, 10)
    >= from).map((m) => m.post))];
  return ids.map((id) => {
    const ms = l.marks.filter((m) => m.post === id)
      .sort((x, y) => x.dueAt < y.dueAt ? -1 : 1);
    const first = ms[0]!;
    const j = l.judgements.find((x) => x.post === id);
    const title = l.titles.get(id) ?? "";
    return { post: id, platform: first.platform, kind: first.kind,
      postedAt: first.postedAt,
      title: clean(a, title, l.rivals) ?? "",
      marks: ms.map((m) => ({ mark: m.mark, state: m.state,
        figures: Object.fromEntries(Object.entries(m.figures ?? {})
          .map(([k, v]) => [k, given(v)])) })),
      ...(j ? { judgement: { verdict: j.verdict, measure: j.measure,
        actual: j.actual, median: j.median, peers: j.peers.length,
        reason: clean(a, j.reason, l.rivals) ?? "" } } : {}) };
  }).sort((x, y) => x.postedAt < y.postedAt ? 1 : -1);
}

/** The kinds of alarm a client may see: those about their own figures.
 * Any other kind is the team's, a new one included until listed. */
const CLIENT_KINDS = new Set(["post-behind", "week-behind",
  "days-not-read", "grant-lapse", "spend-pace", "spend-daily-cap",
  "spend-lifetime-cap", "spend-cost-rise", "spend-no-conversions"]);

const needsOf = (m: MarketingAlarm) => m.shelf === "chat"
  ? "chat" as const : marketingNeedsGoOn(m) ? "go-on" as const
    : "declared" as const;

const stillNeeded = (m: MarketingAlarm) => m.answer || !m.noted?.length
  ? {} : { needs: needsOf(m), noted: m.noted };

function alarmOf(m: MarketingAlarm, a: Audience, now: string,
  rivals: string[]): AlarmCard {
  const words = clean(a, m.clientWords ?? "", rivals) ?? "";
  // a manager's words are the team's: a client reads only what was written
  // for them
  const theirs = a === "operator" ? m.answer?.words : m.answer?.forClient;
  const ans = theirs && clean(a, theirs, rivals);
  return { kind: m.kind, subject: m.subject, raisedAt: m.raisedAt,
    answerBy: m.answerBy, words, open: !m.answer,
    escalated: m.escalatedAt !== undefined,
    ...(m.answer && ans ? { answer: { kind: m.answer.kind, words: ans,
      at: m.answer.at } } : {}),
    ...(a === "operator" ? { figures: m.figures,
      theirWords: [m.words, ...(m.askings ?? []).map((x) => x.words)]
        .filter((x): x is string => !!x), ...stillNeeded(m) } : {}) };
}

function noteOf(l: Loaded, a: Audience) {
  const n = [...l.notes].sort((x, y) => x.week < y.week ? 1 : -1)[0];
  if (!n) return undefined;
  const findings = n.findings.flatMap((f) => {
    const says = clean(a, f.says, l.rivals);
    const label = clean(a, f.label, l.rivals);
    return says && label ? [{ about: f.about, label,
      direction: f.direction, strength: f.strength,
      posts: f.posts.length, says }] : [];
  });
  return findings.length ? { week: n.week, findings } : undefined;
}

function readingRows(l: Loaded, today: string): ReadingRow[] {
  return [...l.days.values()].flat()
    .filter((d) => d.day >= dayPlus(today, -29))
    .map((d) => ({ day: d.day, platform: d.platform, state: d.state,
      via: d.source.via, readAt: d.readAt,
      ...(d.failure ? { failure: d.failure } : {}) }))
    .sort((x, y) => x.day < y.day ? 1 : -1);
}

/** The whole figures view of one client for one audience. */
export function buildFigures(l: Loaded, a: Audience, today: string,
  now: string, span: Span): FiguresView {
  const alarms = l.alarms
    .filter((m) => a === "operator" || CLIENT_KINDS.has(m.kind))
    .map((m) => alarmOf(m, a, now, l.rivals))
    .sort((x, y) => x.raisedAt < y.raisedAt ? 1 : -1);
  return { today, span, alarms,
    targets: l.rows.map((r) => targetCard(r, l, today, span)),
    comparisons: compareCards(l, today, span),
    pacing: pacingCards(l, today),
    unread: unreadOf(l, today, span),
    posts: postsOf(l, a, today, span), note: noteOf(l, a),
    ...(a === "operator" ? { readings: readingRows(l, today) } : {}) };
}

export type { Standing };
