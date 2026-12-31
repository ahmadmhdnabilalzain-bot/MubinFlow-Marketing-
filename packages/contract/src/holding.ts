/// <reference types="node" />
// The model door of a talk between two agents (org/talk-content.json):
// a turn whose points are missing is not filed. The one count of a talk's
// askings (the engine's marketingTalkAsk) holds each call here, and each
// model door adds marketingPointsNow() to the task it sends. A person's
// words and text for a client never come this way.
import { AsyncLocalStorage } from "node:async_hooks";
import list from "../../../org/talk-content.json";
import { aloneOf } from "../../../tools/lib/strict-answer.mjs";
import { marketingHoles } from "./marketing-talk-content";

const MOVES = { ...list.moves, ...list.app_moves };
export type MarketingMove = keyof typeof MOVES;
type Kinds = keyof typeof list.kinds;
type Move = { field: string; of: { true: string; false: string } };

const asking = new AsyncLocalStorage<string>();

const lines = (kind: string) => {
  const k = list.kinds[kind as Kinds] as { points: { id: string;
    holds: string; as?: string }[]; each?: { field: string;
    points: { id: string; holds: string }[] } };
  return [...[...list.every, ...k.points].map((p: { id: string;
    holds: string; as?: string }) => `- ${p.id}: ${p.holds}`
    + (p.as ? ` (a list, one entry a change with ${list.kinds.change.each
      .points.map((c) => c.id).join(", ")}; or "None: " and why)` : "")),
  ...k.each ? [`- ${k.each.field}: a list, one entry each, with:`,
    ...k.each.points.map((p) => `  - ${p.id}: ${p.holds}`)] : []];
};

/** What a seat is asked beside its words, on a move of `move`; `why` is
 * what its last reply lacked, sent back whole. */
export function marketingPointsAsk(move: MarketingMove,
  why: readonly string[] = []): string {
  const { field, of } = MOVES[move] as Move;
  const forms = of.true === of.false
    ? lines(of.true)
    : [`Where "${field}" is true:`, ...lines(of.true),
      `Where "${field}" is false:`, ...lines(of.false)];
  return ["Your reply also carries \"points\", an object with each of "
    + "these, in full: a field of your JSON object, or where your reply is "
    + "not JSON, one last line \"POINTS: {...}\". Your words stay yours.",
  ...forms,
  list.empty.rule, list.wish, ...why].join("\n");
}

/** What the author of a turn of `kind` is asked to give. */
export const marketingKindAsk = (kind: string,
  why: readonly string[] = []) =>
  [...lines(kind), list.empty.rule, list.wish, ...why].join("\n");

/** What `reply` of this move lacks; none where it says neither yes nor
 * no, which is the channel's own silence to count. */
export function marketingPointsHoles(move: MarketingMove,
  reply: unknown): string[] {
  const { field, of } = MOVES[move] as Move;
  // a ruling in a bare string holds no point at all
  if (move === "ruling" && typeof reply === "string") {
    return marketingHoles(of.true, {});
  }
  const got = (reply ?? {}) as Record<string, unknown>;
  // a move with no flag is the same kind whatever was said
  const flag = !field || (move === "ruling" && got[field] === null)
    ? true : got[field];
  if (typeof flag !== "boolean") return [];
  return marketingHoles(of[`${flag}`], got["points"] ?? {});
}

/** `run()`, every model call in it asked for `ask` too. */
export const marketingHolding = <T>(ask: string, run: () => T): T =>
  asking.run(ask, run);

/** `task` as a model door sends it. */
export function marketingPointsNow(task: string): string {
  const ask = asking.getStore();
  return ask ? `${task}\n\n${ask}` : task;
}

const object = (v: unknown) => (typeof v === "object" && v !== null
  && !Array.isArray(v) ? v as Record<string, unknown> : undefined);

const POINTS_LINE = /^[\s*>-]*POINTS\s*:/u;

/** A reply in lines without its points line: its words stay its own. */
export const marketingWithoutPoints = (text: string) => text.split("\n")
  .filter((l) => !POINTS_LINE.test(l)).join("\n");

/** The points in a seat's reply text: the `points` of its JSON object,
 * or its last "POINTS: {...}" line; none where neither reads. */
export function marketingPointsIn(text: string): Record<string, unknown>
  | undefined {
  const own = object(object(aloneOf(text))?.["points"]);
  if (own) return own;
  const line = text.split("\n").reverse()
    .find((l) => POINTS_LINE.test(l));
  return line === undefined ? undefined
    : object(aloneOf(line.slice(line.indexOf(":") + 1)));
}
