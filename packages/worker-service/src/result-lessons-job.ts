// Results teach the agents, in the service (LEDGER 4wl, 4vc): at each
// service's reporting-period step (the content month report, the ads
// month report, the search month report) the client's results are read
// from the client's record, the traits that win or lose become proposed
// client lessons in the lessons loop (kept as the service's own records,
// decided by the account manager or the artifact's signer by the rules
// of `lesson_decide`), and the approved ones join the client record's
// text, so the maker and the reviewer of the next order read the same
// lessons through the history they already read. Once a month the
// traits held by three clients of a sector and channel are written as
// agency candidates for the lead; nothing enters a pack from here.
import type { MarketingLesson } from "@payroll/contract";
import {
  marketingLessonBlock, marketingLessonMatch, marketingMayDecide,
  marketingMemoryLessonStore, marketingResultLessons, marketingRuleRefusal,
  MARKETING_RESULT_SCOPES, type MarketingLessonStore, type ResultLessonRun,
} from "@payroll/marketing/marketing";
import { lastFigures } from "../../../tools/lib/client-bar.mjs";
import { postsOf } from "../../../tools/lib/result-posts.mjs";
import { traitCandidates } from "../../../tools/lib/result-trait-export.mjs";
import { readClientRecord, MEMORY } from "./client-memory";
import type { JobEnv } from "./jobs";
import type { ServiceRecords } from "./records";

export const LESSONS = "lesson";
export const RETIRE_DUE = "lesson-retire-due";
export const CANDIDATES = "lesson-candidates";
export type Service = keyof typeof MARKETING_RESULT_SCOPES;

/** A client's lessons, loaded from the service's records. */
export async function lessonStoreOf(r: ServiceRecords, client: string):
Promise<MarketingLessonStore> {
  const s = marketingMemoryLessonStore();
  for (const x of await r.list<MarketingLesson>(LESSONS, `${client}/`)) {
    s.put(x.value);
  }
  return s;
}

async function keep(r: ServiceRecords, client: string,
  s: MarketingLessonStore): Promise<void> {
  for (const l of s.list(client)) {
    await r.put(LESSONS, `${client}/${l.id}`, l);
  }
}

/** The approved lessons for the maker of each service, as one block;
 * the reviewer's list is the same by construction of the scope. */
export function lessonsBlock(s: MarketingLessonStore, client: string):
string {
  const parts = Object.values(MARKETING_RESULT_SCOPES).map((sc) => {
    const maker = marketingLessonMatch(s.list(client), [], sc.roles[0],
      sc.artifact);
    const judge = marketingLessonMatch(s.list(client), [], sc.roles[1],
      sc.artifact);
    const same = maker.map((l) => l.id).join() === judge.map((l) =>
      l.id).join();
    return same ? marketingLessonBlock(maker).text.trim() : "";
  });
  return parts.filter(Boolean).join(" ");
}

/** Puts the approved lessons into the client's record text, which the
 * history of every order carries to its maker and its reviewer. */
export async function refreshLessonsText(r: ServiceRecords, client: string,
  s: MarketingLessonStore): Promise<string> {
  const rec = await readClientRecord(r, client);
  const text = lessonsBlock(s, client);
  const next = { ...rec };
  if (text) next.lessonsText = text; else delete next.lessonsText;
  await r.put(MEMORY, client, next);
  return text;
}

const sectorOf = async (e: JobEnv, client: string): Promise<string> => {
  const p = await e.host.ports.store.get(client, "profile", client);
  return p.ok && p.record.sector ? p.record.sector : "unspecified";
};

export type StepRead = { run: ResultLessonRun; posts: number;
  figures: Record<string, { period: string;
    metrics: Record<string, number> }> };

/** One reporting period's step: proposes what holds, names what no
 * longer does (for the decider), and refreshes the record's text. The
 * `channels` are the service's own; the figures are the record's own,
 * the ones the pacing watch files. Never fails a report. */
export async function resultLessonsStep(e: JobEnv, client: string,
  service: Service, period: string, at: string, channels: readonly string[]):
  Promise<StepRead> {
  const rec = await readClientRecord(e.records, client);
  const posts = postsOf(rec, { periods: [period] }).filter((p) =>
    channels.includes(p.channel));
  const s = await lessonStoreOf(e.records, client);
  const run = marketingResultLessons(s, { client, period, at, posts,
    sector: await sectorOf(e, client),
    scope: MARKETING_RESULT_SCOPES[service] });
  await keep(e.records, client, s);
  for (const d of run.retire) {
    await e.records.put(RETIRE_DUE, `${client}/${d.id}`, { ...d, at });
  }
  await refreshLessonsText(e.records, client, s);
  return { run, posts: posts.length, figures: lastFigures(rec,
    (x) => x.period === period) };
}

/** A step that cannot fail its report: what it did, or why not. */
export async function lessonsNote(e: JobEnv, client: string,
  service: Service, period: string, at: string, channels: readonly string[]
): Promise<string> {
  try {
    const r = await resultLessonsStep(e, client, service, period, at,
      channels);
    return `${r.run.proposed.length} lesson(s) proposed, ${
      r.run.retire.length} due to retire`;
  } catch (x) { return `lessons not made: ${String(x).slice(0, 80)}`; }
}

/** The account manager's (or the signer's) decision, by the rules of
 * `lesson_decide`; a refusal is in words. Retiring clears its due row. */
export async function decideLesson(e: JobEnv, client: string, id: string,
  decision: "approve" | "retire", by: string, at: string, reason: string):
  Promise<{ ok: true } | { ok: false; message: string }> {
  const s = await lessonStoreOf(e.records, client);
  const l = s.get(client, id);
  if (!l) return { ok: false, message: "no such lesson" };
  const why = marketingMayDecide(by, l, decision)
    ?? (decision === "approve" ? marketingRuleRefusal(l.rule, client)
      : null);
  if (why) return { ok: false, message: why };
  if (decision === "approve" ? l.status !== "proposed"
    : l.status === "retired") {
    return { ok: false, message: `the lesson is ${l.status}` };
  }
  s.replace({ ...l, status: decision === "approve" ? "approved"
    : "retired", decidedBy: by as never, decidedAt: at, reason });
  await keep(e.records, client, s);
  await refreshLessonsText(e.records, client, s);
  return { ok: true };
}

/** The month's agency candidates (three clients of a sector and
 * channel, no client data), kept for the lead to review in one record
 * for the month: written from the second day, and again only when the
 * candidates change. Returns what it wrote, or null. */
export async function exportMonthly(r: ServiceRecords,
  clients: readonly string[], at: string): Promise<string[] | null> {
  const month = at.slice(0, 7);
  if (at.slice(8, 10) < "02") return null;
  const all: MarketingLesson[] = [];
  for (const c of clients) {
    all.push(...(await r.list<MarketingLesson>(LESSONS, `${c}/`))
      .map((x) => x.value));
  }
  const list = traitCandidates(all);
  const had = await r.get<{ candidates: unknown[] }>(CANDIDATES, month);
  if (JSON.stringify(had?.candidates ?? []) === JSON.stringify(list)) {
    return null;
  }
  await r.put(CANDIDATES, month, { month, at, candidates: list });
  return list.map((c) => `${c.sector}/${c.channel}/${c.trait}`);
}
