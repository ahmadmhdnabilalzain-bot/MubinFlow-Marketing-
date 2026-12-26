// Two talks kept in the store (engine talk-verdict.ts), by their own
// channel: `intake-review` (the account manager's cold reading of the
// draft brief, answered by the onboarding agent's revision) and
// `attempt-judge` (the quality reviewer's refusal of an attempt,
// answered by the maker's next attempt). The reviewer's next verdict
// confirms or asks again; the third refusal goes up.
import { MARKETING_NO_BRIEF_YET } from "./talk-ruler-view";
import { marketingRuling } from "@payroll/contract/ruling";
import type { MarketingMediaMakeInput } from "@payroll/contract";
import {
  marketingSaid,
  marketingTalkActed, marketingTalkDue, marketingTalkHeld, marketingTalkUp,
  marketingTalkVerdict, marketingTalkMended, type MarketingSeen,
  type MarketingTalk, type MarketingTalkSeats,
  type MarketingTalkShelf,
} from "@payroll/engine/marketing";
import {
  marketingOk, marketingRefuse, type MarketingStore,
} from "../ports";
import { marketingKeyedId } from "./common";
import { marketingClientWords } from "./talk-seen";
import type { MakeAttempt } from "./make-attempts";
import { marketingTalkFollow } from "./talks";
import type { MarketingToolEnv } from "./toolhost-types";


async function kept(store: MarketingStore, client: string, id: string):
  Promise<MarketingTalk | undefined> {
  const r = await store.get(client, "consult", id);
  return r.ok ? r.record : undefined;
}

/** Stored as it is, whether new or moved on. */
async function save(store: MarketingStore, t: MarketingTalk) {
  return store.transaction(t.client, async (tx) => {
    const now = await tx.get(t.client, "consult", t.id);
    const w = now.ok ? await tx.replace(t.client, "consult", t, now.version)
      : await tx.create(t.client, "consult", t);
    return w.ok ? marketingOk({}) : marketingRefuse("store-failed",
      w.message);
  });
}

/** A shelf in the store, under `client`: for the talks of a gate that
 * reads one client's piece, so that a restart takes them up. */
export function marketingStoreTalks(store: MarketingStore, client: string,
  of: { jobNumber?: string; order?: string } = {}): MarketingTalkShelf {
  return { get: (id) => kept(store, client, id),
    put: async (t) => {
      const w = await save(store, { ...of, ...t, client });
      if (!w.ok) throw new Error(`the talk was not stored: ${w.message}`);
    } };
}

// ---- intake-review -------------------------------------------------

const INTAKE_ASKS = "account-manager";
const INTAKE_ANSWERS = "client-onboarding";

export type MarketingIntakeRuler = {
  rule: (t: MarketingTalk, seen: MarketingSeen) =>
    Promise<{ enough: boolean; words: string }>;
  have: MarketingTalkSeats["have"];
};

const intakeId = (client: string, order: string) =>
  marketingKeyedId("talk", client, "intake-review", order);

/** Before the reviewer reads: what the onboarding agent said it
 * changed answers the talk. Returns the points still open, for the
 * reviewer; `silent` where the talk waits and the agent said nothing. */
export async function marketingIntakeAsked(store: MarketingStore,
  c: { client: string; order: string; words?: string | undefined;
    at: string }): Promise<{ open: string[]; silent: boolean }> {
  const t = await kept(store, c.client, intakeId(c.client, c.order));
  if (!t) return { open: [], silent: false };
  // ruled not to stand: the maker's words on what it did are its act
  if (marketingTalkDue(t)) {
    const words = c.words?.trim();
    const acted = words
      ? marketingTalkActed(t, { words: marketingSaid(words) }, c.at) : null;
    if (!acted?.ok) return { open: [], silent: true };
    await save(store, acted.talk);
    return { open: [t.answer!], silent: false };
  }
  if (t.state === "confirmed") return { open: [], silent: false };
  const asked = t.turns!.filter((x) => x.by === INTAKE_ASKS
    && (x.kind === "ask" || x.kind === "again")).at(-1);
  const next = marketingTalkMended(t, c.words ?? "", c.at);
  if (next !== t) await save(store, next);
  return { open: asked ? [asked.text] : [],
    silent: next.state === "open" && next.ruler === undefined };
}

/** The reviewer's verdict moves the talk; it says whether the brief
 * may go on, ruled where it went up. */
export async function marketingIntakeJudged(store: MarketingStore,
  c: { client: string; order: string; enough: boolean; gaps: string[];
    words?: string | undefined; at: string;
    /** The draft judged, as the ruler reads it. */
    draft: string;
    /** What the client typed in forms, and the chat in hand. */
    form?: object | undefined; said?: readonly { from: string;
      text: string; at: string }[] | undefined },
  ruler?: MarketingIntakeRuler):
  Promise<{ enough: boolean; held: string | null }> {
  const id = intakeId(c.client, c.order);
  // the refusal is the reviewer's turn: its gaps, else its words
  const refusal = c.gaps.join("; ").trim() || c.words?.trim();
  if (!c.enough && !refusal) {
    throw new Error("the reviewer gave no words on what is missing");
  }
  let t = marketingTalkVerdict(await kept(store, c.client, id), { id,
    client: c.client, channel: "intake-review", opener: INTAKE_ASKS,
    answerer: INTAKE_ANSWERS, at: c.at, words: c.words,
    open: c.enough ? null : refusal! });
  // the talk holds its own order's delivery and no other
  if (t) t = { ...t, order: c.order };
  let enough = c.enough;
  if (t && ruler && t.ruler !== undefined && t.state !== "confirmed") {
    await save(store, t);
    const seats: MarketingTalkSeats = { have: ruler.have,
      seen: async () => ({ brief: `${MARKETING_NO_BRIEF_YET} The list `
        + `as filled so far: ${c.draft}`,
        client: await marketingClientWords(store, c.client, c.form, c.said),
        work: c.draft }),
      rule: marketingRuling(async (x: MarketingTalk, s?: MarketingSeen) => {
        const r = await ruler.rule(x, s!);
        return { words: r.words, stands: r.enough };
      }) };
    t = await marketingTalkUp(t, seats, () => c.at, async (x) => {
      const w = await save(store, x);
      if (!w.ok) throw new Error(`the talk was not stored: ${w.message}`);
    });
    // a ruling stored before this run says whether the brief stands
    enough = t.stands === true;
  }
  if (t) await save(store, t);
  const held = marketingTalkHeld([t]);
  return { enough: enough && held === null, held };
}

// ---- attempt-judge -------------------------------------------------

const JUDGE = "quality-reviewer";

export const marketingAttemptTalkId = (client: string, piece: string,
  asset: string) =>
  marketingKeyedId("talk", client, "attempt", piece, asset);

/** True on the maker's own task for this talk, where it may make. */
export const marketingAttemptTalkTask = (env: MarketingToolEnv,
  i: Pick<MarketingMediaMakeInput, "piece" | "asset">) =>
  env.run.task.artifact === ("consult" as never) && i.asset !== undefined
  && env.run.task.key === marketingAttemptTalkId(env.run.client, i.piece,
    i.asset);

/** Store the talk, then the tasks of its next move. */
async function follow(env: MarketingToolEnv, t: MarketingTalk,
  moved?: string) {
  const now = await env.ports.clock.now();
  if (!now.ok) return marketingRefuse("store-failed", "no clock");
  const r = await env.ports.store.transaction(t.client, async (tx) => {
    const had = await tx.get(t.client, "consult", t.id);
    if (!had.ok) {
      const made = await tx.create(t.client, "consult", t);
      if (!made.ok) return marketingRefuse("store-failed", made.message);
    }
    const at = await tx.get(t.client, "consult", t.id);
    if (!at.ok) return marketingRefuse("store-failed", at.message);
    const bad = await marketingTalkFollow(tx, t, at.version,
      { now: now.instant, period: env.run.task.period,
        ...(moved === undefined ? {} : { moved }) });
    return bad ?? marketingOk({});
  });
  return r;
}

const stored = (env: MarketingToolEnv, a: MakeAttempt) =>
  kept(env.ports.store, env.run.client,
    marketingAttemptTalkId(env.run.client, a.piece, a.asset));

/** Why this call must carry `words`: a talk on the asset waits for the
 * caller's own answer (the maker) or confirmation (the reviewer). */
export async function marketingAttemptOwes(env: MarketingToolEnv,
  i: Pick<MarketingMediaMakeInput, "piece" | "asset" | "words">):
  Promise<string | null> {
  if (i.words?.trim() || i.asset === undefined) return null;
  const t = await kept(env.ports.store, env.run.client,
    marketingAttemptTalkId(env.run.client, i.piece, i.asset));
  if (!t || t.ruler !== undefined) return null;
  const owed = t.state === "open" ? t.to
    : t.state === "answered" ? t.asker : null;
  return owed !== env.run.agent ? null : "a talk on this asset waits for "
    + "you: give `words`, your own words to the other seat: each point, "
    + "in full";
}

/** The maker's next attempt answers the reviewer's refusal. */
export async function marketingAttemptAnswered(env: MarketingToolEnv,
  a: MakeAttempt, words: string | undefined): Promise<void> {
  const t = await stored(env, a);
  if (!t || t.state !== "open" || t.ruler !== undefined
    || t.to !== env.run.agent) return;
  // made from another task: the one asking for it is done, or it would
  // pay for the same thing again
  const answered = marketingTalkMended(t, words ?? "", a.at);
  if (answered === t) return;
  await follow(env, answered,
  t.consultTask === env.run.task.id ? undefined : t.consultTask);
}

/** The reviewer's verdict on an attempt: a refusal opens the talk or
 * asks again; an acceptance confirms it. `said` is the refusal in the
 * reviewer's words; the cause and the attempt are an event beside it. */
export async function marketingAttemptVerdict(env: MarketingToolEnv,
  a: MakeAttempt, refused: { cause: string; said: string } | null,
  words?: string):
  Promise<void> {
  const id = marketingAttemptTalkId(env.run.client, a.piece, a.asset);
  const was = await stored(env, a);
  const now = await env.ports.clock.now();
  if (!now.ok) return;
  const t = marketingTalkVerdict(was, { id, client: env.run.client,
    channel: "attempt-judge", opener: JUDGE,
    answerer: a.by ?? "generation-specialist", at: now.instant, words,
    open: refused === null ? null : marketingSaid(refused.said),
    ...(refused === null ? {} : { found: `Attempt ${a.attempt} of asset `
      + `${a.asset}, piece ${a.piece}, is refused: ${refused.cause}` }) });
  if (!t || (was && t === was)) return;
  const fresh = was === undefined || was.state === "confirmed";
  await follow(env, fresh ? { ...t, askerTask: env.run.task.id,
    consultTask: env.run.task.id,
    ...(env.run.task.jobNumber === undefined ? {}
      : { jobNumber: env.run.task.jobNumber }) } : t);
}
