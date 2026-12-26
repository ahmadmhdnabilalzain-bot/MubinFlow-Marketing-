// What a message between agents must hold, read from the one list,
// org/talk-content.json (tools read it in lib/talk-content.mjs). A point
// is there or it is not: nothing is counted, cut or summed up.
import list from "../../../org/talk-content.json";
import { MARKETING_TALK_ASKS } from "./marketing-rounds";

type Point = { id: string; holds: string; as?: string };
type Kind = { is: string; points: Point[];
  each?: { field: string; points: Point[] } };
export type MarketingMessage = Record<string, unknown>;

const KINDS = list.kinds as Record<string, Kind>;

function kindOf(kind: string): Kind {
  const k = KINDS[kind];
  if (!k) throw new Error(`no kind of message "${kind}"`);
  return k;
}

const pointsOf = (kind: string): Point[] =>
  [...list.every, ...kindOf(kind).points];
const entryPoints = (kind: string) => kindOf(kind).each?.points ?? [];

const TEXT = { type: "string" };
const object = (properties: Record<string, unknown>) => ({
  type: "object", properties, required: Object.keys(properties),
  additionalProperties: false });
const rows = (points: Point[]) => ({ type: "array",
  items: object(Object.fromEntries(points.map((p) => [p.id, TEXT]))) });

/** The JSON schema of a message of `kind`, for a door that forces one. */
export function marketingShapeOf(kind: string) {
  const own = pointsOf(kind).map((p) => [p.id, p.as
    ? { anyOf: [rows(entryPoints(p.as)), TEXT] } : TEXT] as const);
  const { each } = kindOf(kind);
  return object(Object.fromEntries([...own,
    ...each ? [[each.field, rows(each.points)] as const] : []]));
}

const lines = (points: Point[]) => points.map((p) => `- ${p.id}: ${p.holds}`
  + (p.as ? ` (a list, each with the points of "${p.as}")` : ""));

/** The words that ask a seat for a message of `kind`. */
export function marketingAskOf(kind: string): string {
  const { is, each } = kindOf(kind);
  return [`Reply with one JSON object only: ${is}, each point in full.`,
    ...lines(pointsOf(kind)),
    ...each ? [`- ${each.field}: a list, one entry each, with:`,
      ...lines(each.points)] : [],
    list.empty.rule, list.wish].join("\n");
}

const said = (v: unknown) => typeof v === "string"
  && !list.empty.words.includes(v.trim().toLowerCase()
    .replace(/[.!]+$/, ""));
const refusal = (kind: string, holds: string) => list.refusal
  .replace("{kind}", kindOf(kind).is.replace(/^./, (c) => c.toUpperCase()))
  .replace("{holds}", holds);

function parsed(reply: unknown): MarketingMessage {
  if (typeof reply !== "string") return (reply ?? {}) as MarketingMessage;
  try {
    return JSON.parse(/\{[\s\S]*\}/.exec(reply)![0]) as MarketingMessage;
  } catch {
    return {};
  }
}

/** The holes of the list `v`; an empty or missing list is one hole. */
function entryHoles(kind: string, v: unknown, none: string): string[] {
  if (!Array.isArray(v) || !v.length) return [refusal(kind, none)];
  return v.flatMap((entry: MarketingMessage, i) => entryPoints(kind)
    .filter((p) => !said(entry?.[p.id]))
    .map((p) => `${refusal(kind, p.holds)} (entry ${i + 1})`));
}

/** Each thing `message` of `kind` fails to hold, as the sentence that sends
 * it back. `questions`: how many an answer has to answer. */
export function marketingHoles(kind: string, message: unknown,
  o: { questions?: number } = {}): string[] {
  const m = parsed(message);
  const { each } = kindOf(kind);
  const own = pointsOf(kind).flatMap((p) => {
    const v = m[p.id];
    if (p.as && Array.isArray(v)) return entryHoles(p.as, v, p.holds);
    return said(v) ? [] : [refusal(kind, p.holds)];
  });
  if (!each) return own;
  const got = m[each.field];
  const listed = entryHoles(kind, got, `its ${each.field}, one by one`);
  const short = !listed.length
    && (o.questions ?? 0) > (got as unknown[]).length;
  return [...own, ...listed, ...short
    ? [refusal(kind, `an answer to each of ${o.questions}`)] : []];
}

/** `ask(task)` until its reply holds every point of `kind`, the reasons
 * sent back whole each time. No message where it never did: `holes` says
 * why, and the caller's talk stays open. */
export async function marketingFullAsk(
  ask: (task: string) => Promise<unknown>, kind: string, task: string,
  o: { questions?: number } = {}) {
  let holes: string[] = [];
  for (let n = 0; n < MARKETING_TALK_ASKS; n += 1) {
    const reply = await ask([task, marketingAskOf(kind), ...holes].join("\n"));
    holes = marketingHoles(kind, reply, o);
    if (!holes.length) return { message: parsed(reply), holes };
  }
  return { message: undefined, holes };
}
