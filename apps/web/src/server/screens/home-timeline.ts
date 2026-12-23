// The home screen's order timeline as data: the steps to come and what
// is done, in the client lines (LEDGER 4yn, 4me).
import type { MarketingClientVars } from "@payroll/contract";
import type { Locale } from "../../i18n/config";
import { dateTime, day } from "../../lib/format";
import { groupTimeline, stepsToCome, type TimelineRow }
  from "../../lib/order-timeline-view";
import type { HomeDone, HomeStep, HomeTimeline }
  from "../../screens/home/props";
import type { ClientTimeline } from "../data/mine-timeline";
import { linesOf, type Lines } from "./words";

const when = (l: Locale, at: string) =>
  at.length === 10 ? day(l, at) : dateTime(l, at);

/** The client lines the rows of one order use. */
function tableOf(rows: TimelineRow[],
  todo: ReturnType<typeof stepsToCome>, half?: string) {
  const ids = [...rows.map((r) => `timeline.${r.name
    ? "concept-chosen" : r.step}`), ...todo.map((s) => s.line === "flow"
    ? `timeline.flow-${s.id}` : `order.${s.line}.${s.id}`),
  `timeline.${half ? `half-${half}` : "title"}`, "timeline.empty"];
  return Object.fromEntries(ids.map((id) => [id, { client: id }]));
}

const doneRow = (L: Lines, l: Locale, r: TimelineRow): HomeDone => ({
  id: r.step, words: L(`timeline.${r.name ? "concept-chosen" : r.step}`,
    r.name ? { name: "" } as MarketingClientVars : {}),
  name: r.name ? r.name[l] : null,
  times: r.times.map((t) => when(l, t)), href: r.href });

const todoRow = (L: Lines, s: ReturnType<typeof stepsToCome>[number],
  i: number): HomeStep => ({ id: s.id, current: i === 0,
  words: L(s.line === "flow" ? `timeline.flow-${s.id}`
    : `order.${s.line}.${s.id}`) });

export async function timelineRows(t: ClientTimeline, l: Locale,
  titleLine: HomeTimeline["title"] | null): Promise<HomeTimeline> {
  const rows = groupTimeline(t.entries);
  const todo = stepsToCome(t.entries, t);
  const L = await linesOf(tableOf(rows, todo, t.half), {}, l);
  const title = t.half || !titleLine
    ? L(`timeline.${t.half ? `half-${t.half}` : "title"}`) : titleLine;
  return { key: t.half ?? "one", title,
    next: todo.map((s, i) => todoRow(L, s, i)),
    done: rows.map((r) => doneRow(L, l, r)),
    empty: t.entries.length === 0 ? L("timeline.empty") : null };
}

