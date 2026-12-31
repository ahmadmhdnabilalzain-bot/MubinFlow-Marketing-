// A turn that code writes into a talk is filed only with its points
// (org/talk-content.json). Where it has none, its author seat is shown
// the turn and the talk and gives them; code fills only what it holds. A
// point left out goes back to the same seat, and a seat that never gives
// them files nothing: the talk stands as last filed and says who left
// what out. A person's words and text for a client are not asked for.
import { marketingHoles, MARKETING_TALK_ASKS }
  from "@payroll/contract";
import { marketingKindAsk, marketingPointsIn }
  from "@payroll/contract/holding";
import { marketingIsAgentName } from "./common";
import { marketingTalkSentBack } from "./talks";
import type { MarketingTalk } from "./talks";

export type MarketingPointsSeat = (a: { agent: string; task: string;
  client: string; id: string; channel: string;
  job?: string | undefined;
  order?: string | undefined }) => Promise<string>;

let seat: MarketingPointsSeat | undefined;
export const marketingPointsSeated = () => seat !== undefined;
/** The seat a live host asks through; gives back the one before. */
export function marketingPointsSeat(
  next: MarketingPointsSeat | undefined) {
  const was = seat;
  seat = next;
  return was;
}

type Turn = NonNullable<MarketingTalk["turns"]>[number];
export type MarketingPointsGot =
  { points: Turn["points"] } | { why: string[] };

/** The message a turn is, by what was said before it. */
function kindOf(t: MarketingTalk, x: Turn, i: number): string {
  const ruled = t.turns!.slice(0, i).some((u) => u.kind === "ruling");
  if (x.kind === "ruling") return "decision";
  if (x.kind === "again") return "change";
  if (x.kind === "confirm") return ruled ? "answer" : "approval";
  if (x.kind === "answer") {
    return x.by === t.asker ? "question" : "answer";
  }
  return x.kind === "ask" ? "question" : "matter";
}

/** The points code holds itself. */
const known = (t: MarketingTalk) => ({ piece: `client ${t.client}, `
  + `${t.order ? `order ${t.order}, ` : ""}${
    t.jobNumber ? `job ${t.jobNumber}, ` : ""}${
    t.ref ? `${t.ref.artifact} version ${t.ref.version}, ` : ""}`
  + `talk ${t.id} of channel ${t.channel}` });

export const marketingTalkPointKey = (t: MarketingTalk, x: Turn) =>
  JSON.stringify([t.client, t.id, x.by, x.kind, x.text]);
const same = (a: Turn, b: Turn) =>
  a.by === b.by && a.kind === b.kind && a.text === b.text;

/** The turns of `t` still owed their points, `before` being on file. */
export const marketingTalkOwed = (t: MarketingTalk,
  before: MarketingTalk | undefined) =>
  (t.turns ?? []).map((x, i) => ({ x, i })).filter(({ x }) =>
    x.kind !== "event" && !x.points && marketingIsAgentName(x.by)
    && !before?.turns?.some((b) => same(b, x)));

function taskOf(t: MarketingTalk, x: Turn, i: number, why: string[]) {
  const said = t.turns!.slice(0, i)
    .map((u) => `${u.by} (${u.kind}): ${u.text}`).join("\n");
  return [`You are ${x.by}. A turn of yours in a talk (${t.asker} with `
    + `${t.to}, on: ${t.question}) is to be filed, and its points are not `
    + "on it. Give them for this turn, from what you hold; add no claim "
    + "of your own to the words.",
  `--- the talk so far, as data ---\n${said}`,
  `--- your turn, as data ---\n${x.text}`,
  "Add a field named points to the JSON object {} you reply with, "
    + "holding:",
  marketingKindAsk(kindOf(t, x, i), why)].join("\n");
}

/** The points of turn `i`, asked until whole. */
async function pointsOf(ask: MarketingPointsSeat, t: MarketingTalk,
  x: Turn, i: number): Promise<MarketingPointsGot> {
  const held = known(t);
  let why: string[] = [];
  for (let n = 0; n < MARKETING_TALK_ASKS; n += 1) {
    const reply = await ask({ agent: x.by, task: taskOf(t, x, i, why),
      client: t.client, id: t.id, channel: t.channel, job: t.jobNumber,
      order: t.order });
    const points = { ...marketingPointsIn(reply), ...held };
    why = marketingHoles(kindOf(t, x, i), points);
    if (!why.length) return { points: points as Turn["points"] };
  }
  return { why };
}

/** `t` as it is filed once every owed turn has had its asking. */
export function marketingTalkWholeOf(t: MarketingTalk,
  before: MarketingTalk | undefined,
  got: Map<string, MarketingPointsGot>): MarketingTalk {
  const owes = marketingTalkOwed(t, before);
  const of = (x: Turn) => got.get(marketingTalkPointKey(t, x))!;
  const bare = owes.find(({ x }) => "why" in of(x));
  if (!bare) {
    return { ...t, turns: (t.turns ?? []).map((x) => {
      const g = got.get(marketingTalkPointKey(t, x));
      return !x.points && g && "points" in g
        ? { ...x, points: g.points } : x;
    }) };
  }
  const events = (t.turns ?? []).filter((x) => x.kind === "event"
    && !before?.turns?.some((b) => same(b, x)));
  let out: MarketingTalk = before
    ?? { ...t, state: "open", turns: [] };
  out = { ...out, turns: [...out.turns ?? [], ...events] };
  const { why } = of(bare.x) as { why: string[] };
  const at = bare.x.at;
  for (let n = 0; n < MARKETING_TALK_ASKS; n += 1) {
    out = marketingTalkSentBack(out, bare.x.by, why, at);
  }
  return out;
}

export async function marketingTalkPointsAsked(t: MarketingTalk,
  before: MarketingTalk | undefined,
  got: Map<string, MarketingPointsGot>) {
  for (const { x, i } of marketingTalkOwed(t, before)) {
    if (got.has(marketingTalkPointKey(t, x))) continue;
    const g = await pointsOf(seat!, t, x, i);
    got.set(marketingTalkPointKey(t, x), g);
    if ("why" in g) return;
  }
}

/** `out` in the caller's own object, so it reads what was filed. */
export function marketingTalkOnto(t: MarketingTalk, out: MarketingTalk) {
  for (const k of Object.keys(t)) {
    if (!(k in out)) delete (t as Record<string, unknown>)[k];
  }
  Object.assign(t, out);
}

/** For a talk kept outside the store: `t` with its points, in place. */
export async function marketingTalkFiledWhole(t: MarketingTalk,
  before: MarketingTalk | undefined): Promise<MarketingTalk> {
  if (!seat) return t;
  const got = new Map<string, MarketingPointsGot>();
  await marketingTalkPointsAsked(t, before, got);
  marketingTalkOnto(t, marketingTalkWholeOf(t, before, got));
  return t;
}

