// Two talks kept in the store (engine talk-verdict.ts), by their own
// channel: `intake-review` (the account manager's cold reading of the
// draft brief, answered by the onboarding agent's revision) and
// `attempt-judge` (the quality reviewer's refusal of an attempt,
// answered by the maker's next attempt). The reviewer's next verdict
// confirms or asks again; the third refusal goes up.
import { marketingRuling } from "@payroll/contract/ruling";
import type { MarketingMediaMakeInput } from "@payroll/contract";
import {
  marketingSaid,
  marketingTalkActed, marketingTalkDue, marketingTalkHeld, marketingTalkUp,
  marketingTalkVerdict,
  marketingTalkMended, type MarketingTalk, type MarketingTalkSeats,
  type MarketingTalkShelf,
} from "@payroll/engine/marketing";
import {
  marketingOk, marketingRefuse, type MarketingStore,
} from "../ports";
import { marketingKeyedId } from "./common";
import { marketingKept, marketingUnreadTell } from "./talks-read";
import type { MakeAttempt } from "./make-attempts";
import { marketingTalkFollow } from "./talks";
import type { MarketingToolEnv } from "./toolhost-types";


const kept = (store: Pick<MarketingStore, "get">, client: string,
  id: string) => marketingKept(store, client, "consult", id);

/** Stored as it is, whether new or moved on. */
async function save(store: MarketingStore, t: MarketingTalk) {
  return store.transaction(t.client, async (tx) => {
    const now = await kept(tx, t.client, t.id);
    if (now.is === "unread") {
      return marketingRefuse("store-failed", now.why);
    }
    const w = now.is === "found"
      ? await tx.replace(t.client, "consult", t, now.version)
      : await tx.create(t.client, "consult", t);
    return w.ok ? marketingOk({}) : marketingRefuse("store-failed",
      w.message);
  });
}

/** A shelf in the store, under `client`: for the talks of a gate that
 * reads one client's piece, so that a restart takes them up. */
export function marketingStoreTalks(store: MarketingStore, client: string,
  of: { jobNumber?: string; order?: string } = {},
  now: () => Date = () => new Date()): MarketingTalkShelf {
  return { get: async (id) => {
    const got = await kept(store, client, id);
    if (got.is !== "unread") {
      return got.is === "found" ? got.record : undefined;
    }
    // a shelf has no third answer: it throws, and the gate holds
    await marketingUnreadTell(store, client, now().toISOString());
    throw new Error(got.why);
  },
    put: async (t) => {
      const w = await save(store, { ...of, ...t, client });
      if (!w.ok) throw new Error(`the talk was not stored: ${w.message}`);
    } };
}

// ---- intake-review -------------------------------------------------

const INTAKE_ASKS = "account-manager";
const INTAKE_ANSWERS = "client-onboarding";

export type MarketingIntakeRuler = {
  rule: (t: MarketingTalk) => Promise<{ enough: boolean; words: string }>;
  have: MarketingTalkSeats["have"];
};

const intakeId = (client: string, order: string) =>
  marketingKeyedId("talk", client, "intake-review", order);

/** Before the reviewer reads: what the onboarding agent said it
 * changed answers the talk. Returns the points still open, for the
 * reviewer; `silent` where the talk waits and the agent said nothing. */
export async function marketingIntakeAsked(store: MarketingStore,
  c: { client: string; order: string; words?: string | undefined;
    at: string }):
  Promise<{ open: string[]; silent: boolean; unread?: string }> {
  const got = await kept(store, c.client, intakeId(c.client, c.order));
  if (got.is === "unread") {
    await marketingUnreadTell(store, c.client, c.at);
    return { open: [], silent: true, unread: got.why };
  }
  if (got.is === "none") return { open: [], silent: false };
  const t = got.record;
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
    words?: string | undefined; at: string },
  ruler?: MarketingIntakeRuler):
  Promise<{ enough: boolean; held: string | null }> {
  const id = intakeId(c.client, c.order);
  // the refusal is the reviewer's turn: its gaps, else its words
  const refusal = c.gaps.join("; ").trim() || c.words?.trim();
  if (!c.enough && !refusal) {
    throw new Error("the reviewer gave no words on what is missing");
  }
  const got = await kept(store, c.client, id);
  if (got.is === "unread") {
    await marketingUnreadTell(store, c.client, c.at);
    return { enough: false, held: got.why };
  }
  const was = got.is === "found" ? got.record : undefined;
  let t = marketingTalkVerdict(was, { id,
    client: c.client, channel: "intake-review", opener: INTAKE_ASKS,
    answerer: INTAKE_ANSWERS, at: c.at, words: c.words,
    open: c.enough ? null : refusal! });
  // the talk holds its own order's delivery and no other
  if (t) t = { ...t, order: c.order };
  let enough = c.enough;
  if (t && ruler && t.ruler !== undefined && t.state !== "confirmed") {
    await save(store, t);
    const seats: MarketingTalkSeats = { have: ruler.have,
      rule: marketingRuling(async (x) => {
        const r = await ruler.rule(x);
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
    const had = await kept(tx, t.client, t.id);
    if (had.is === "unread") {
      return marketingRefuse("store-failed", had.why);
    }
    if (had.is === "none") {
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

/** Files the row of a read that keeps failing, by the run's clock. */
async function tell(env: MarketingToolEnv) {
  const now = await env.ports.clock.now();
  if (now.ok) {
    await marketingUnreadTell(env.ports.store, env.run.client, now.instant);
  }
}

/** Why this call must carry `words`: a talk on the asset waits for the
 * caller's own answer (the maker) or confirmation (the reviewer). */
export async function marketingAttemptOwes(env: MarketingToolEnv,
  i: Pick<MarketingMediaMakeInput, "piece" | "asset" | "words">):
  Promise<string | null> {
  if (i.words?.trim() || i.asset === undefined) return null;
  const got = await kept(env.ports.store, env.run.client,
    marketingAttemptTalkId(env.run.client, i.piece, i.asset));
  if (got.is === "unread") {
    await tell(env);
    return `${got.why}: nothing is made or accepted; try again`;
  }
  if (got.is === "none" || got.record.ruler !== undefined) return null;
  const t = got.record;
  const owed = t.state === "open" ? t.to
    : t.state === "answered" ? t.asker : null;
  return owed !== env.run.agent ? null : "a talk on this asset waits for "
    + "you: give `words`, your own words to the other seat: each point, "
    + "in full";
}

/** The maker's words on an open talk it owes an answer in. */
const owes = (t: MarketingTalk, who: string) =>
  t.state === "open" && t.ruler === undefined && t.to === who;

/** The maker's next attempt answers the reviewer's refusal. False where
 * the talk could not be read: the caller keeps the words for later. */
export async function marketingAttemptAnswered(env: MarketingToolEnv,
  a: MakeAttempt, words: string | undefined): Promise<boolean> {
  const got = await stored(env, a);
  // unread: the talk stays open and owed, so it holds what it holds
  if (got.is === "unread") {
    await tell(env);
    return false;
  }
  if (got.is === "none" || !owes(got.record, env.run.agent)) return true;
  const t = got.record;
  // made from another task: the one asking for it is done, or it would
  // pay for the same thing again
  const answered = marketingTalkMended(t, words ?? "", a.at);
  if (answered === t) return true;
  await follow(env, answered,
  t.consultTask === env.run.task.id ? undefined : t.consultTask);
  return true;
}

/** Words kept over an unread talk are filed now that it reads. */
async function fileSaid(env: MarketingToolEnv, a: MakeAttempt,
  t: MarketingTalk | undefined) {
  if (!a.said || !t || !owes(t, a.by ?? "generation-specialist")) return t;
  const answered = marketingTalkMended(t, a.said, a.at);
  if (answered === t) return t;
  const filed = await follow(env, answered);
  if (!filed.ok) throw new Error(`the words were not filed: ${
    filed.message}`);
  const now = await stored(env, a);
  if (now.is !== "found") throw new Error("the talk could not be read");
  return now.record;
}

const refusalOf = (a: MakeAttempt) =>
  `Attempt ${a.attempt} of asset ${a.asset}, piece ${a.piece}, is refused`;

/** The reviewer's verdict on an attempt: a refusal opens the talk or
 * asks again; an acceptance confirms it. `said` is the refusal in the
 * reviewer's words; the cause and the attempt are an event beside it. */
export async function marketingAttemptVerdict(env: MarketingToolEnv,
  a: MakeAttempt, refused: { cause: string; said: string } | null,
  words?: string):
  Promise<void> {
  const id = marketingAttemptTalkId(env.run.client, a.piece, a.asset);
  const got = await stored(env, a);
  if (got.is === "unread") {
    await tell(env);
    throw new Error(`the verdict was not filed: ${got.why}`);
  }
  const was = await fileSaid(env, a,
    got.is === "found" ? got.record : undefined);
  // a retry after the decision was filed: this attempt is refused once
  if (refused !== null && was?.turns.some((x) =>
    x.text.startsWith(`${refusalOf(a)}:`))) return;
  const now = await env.ports.clock.now();
  if (!now.ok) return;
  const t = marketingTalkVerdict(was, { id, client: env.run.client,
    channel: "attempt-judge", opener: JUDGE,
    answerer: a.by ?? "generation-specialist", at: now.instant, words,
    open: refused === null ? null : marketingSaid(refused.said),
    ...(refused === null ? {}
      : { found: `${refusalOf(a)}: ${refused.cause}` }) });
  if (!t || (was && t === was)) return;
  const fresh = was === undefined || was.state === "confirmed";
  const filed = await follow(env, fresh ? { ...t,
    askerTask: env.run.task.id, consultTask: env.run.task.id,
    ...(env.run.task.jobNumber === undefined ? {}
      : { jobNumber: env.run.task.jobNumber }) } : t);
  if (!filed.ok) {
    throw new Error(`the verdict was not filed: ${filed.message}`);
  }
}
