// Two talks kept in the store (engine talk-verdict.ts), by their own
// channel: `intake-review` (the account manager's cold reading of the
// draft brief, answered by the onboarding agent's revision) and
// `attempt-judge` (the quality reviewer's refusal of an attempt,
// answered by the maker's next attempt). The reviewer's next verdict
// confirms or asks again; the third refusal goes up.
import { heldForRuler } from "../../../../../tools/lib/ruler-quiet.mjs";
import { MARKETING_NO_BRIEF_YET } from "./talk-ruler-view";
import { marketingRuling } from "@payroll/contract/ruling";
import type { MarketingMediaMakeInput } from "@payroll/contract";
import {
  marketingSaid,
  marketingTalkActed, marketingTalkDue, marketingTalkHeld, marketingTalkUp,
  marketingTalkCalls, marketingTalkMute, marketingTalkNotYet,
  marketingTalkSilenced,
  marketingTalkVerdict, marketingMarkOf, marketingTalkOnRuling,
  marketingTalkFile, marketingTalkFiled, marketingTalkRead,
  marketingTalkMended, type MarketingSeen, type MarketingTalk,
  type MarketingTalkSeats,
  type MarketingTalkShelf, marketingTalkReader,
} from "@payroll/engine/marketing";
import {
  marketingOk, marketingRefuse, type MarketingStore,
} from "../ports";
import { marketingKeyedId } from "./common";
import { marketingRulerWords } from "./talk-seen";
import type { MakeAttempt } from "./make-attempts";
import { marketingActHeld, marketingActRead } from "./talks-acted";
import { marketingNewBytes } from "./attempt-bytes";
import { marketingTalkFollow } from "./talks";
import type { MarketingToolEnv } from "./toolhost-types";
import {
  marketingKept, marketingKeptOrThrow, marketingUnreadTell,
  MarketingUnread,
} from "./talks-read";


const kept = (store: Pick<MarketingStore, "get">, client: string,
  id: string) => marketingKeptOrThrow(store, client, "consult", id);

/** What a read that failed gives its caller; any other fault goes on. */
const unread = <T>(x: unknown, then: (why: string) => T): T => {
  if (x instanceof MarketingUnread) return then(x.message);
  throw x;
};

/** Stored as it is, whether new or moved on. */
async function save(store: MarketingStore, t: MarketingTalk) {
  return store.transaction(t.client, async (tx) => {
    const now = await marketingKept(tx, t.client, "consult", t.id);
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
  // a shelf has no third answer: it throws, and the gate holds
  return { get: (id) => kept(store, client, id).catch(async (x) => {
    await marketingUnreadTell(store, client, now().toISOString());
    throw x;
  }),
    claim: async (id) => {
      const w = await store.create(client, "arabic-ask", { client, id });
      if (!w.ok && w.code !== "exists") {
        throw new Error(`the claim was not stored: ${w.message}`);
      }
      return w.ok;
    },
    put: async (t) => {
      const w = await save(store, { ...of, ...t, client });
      if (!w.ok) throw new Error(`the talk was not stored: ${w.message}`);
    } };
}

/** The talk a matter is on now: an ended talk is kept, and what comes
 * after it takes the next id. */
async function latest(store: MarketingStore, client: string,
  ids: (n: number) => string) {
  let id = ids(1);
  let t = await kept(store, client, id);
  for (let n = 2; t !== undefined; n += 1) {
    const next = await kept(store, client, ids(n));
    if (next === undefined) break;
    [id, t] = [ids(n), next];
  }
  return { id, t };
}

/** Where a refusal is written: the matter's talk, or a new one where
 * that talk has ended. */
async function refusedOn(store: MarketingStore, client: string,
  ids: (n: number) => string) {
  const at = await latest(store, client, ids);
  if (at.t?.state !== "confirmed" || marketingTalkDue(at.t)) return at;
  let n = 1;
  while (ids(n) !== at.id) n += 1;
  return { id: ids(n + 1), t: undefined };
}

const nth = (n: number) => n === 1 ? [] : [String(n)];

// ---- intake-review -------------------------------------------------

const INTAKE_ASKS = "account-manager";
const INTAKE_ANSWERS = "client-onboarding";

export type MarketingIntakeRuler = {
  rule: (t: MarketingTalk, seen: MarketingSeen) =>
    Promise<{ enough: boolean; words: string }>;
  have: MarketingTalkSeats["have"];
  takeBack?: MarketingTalkSeats["takeBack"];
};

const intakeIds = (client: string, order: string) => (n: number) =>
  marketingKeyedId("talk", client, "intake-review", order, ...nth(n));

/** The manager's words on a brief ruled not to stand and still to be
 * changed, as the onboarding agent's next turn gets them. */
export async function marketingIntakeRuled(store: MarketingStore,
  client: string, order: string): Promise<string> {
  // unread adds nothing to the notice; the gate itself holds
  const t = await latest(store, client, intakeIds(client, order))
    .then((x) => x.t, (x) => unread(x, () => undefined));
  if (!t || !marketingTalkDue(t)) return "";
  const ruled = t.turns!.filter((x) => x.kind === "ruling").at(-1)!.text;
  return ` The manager ruled that the brief does not stand: "${ruled}". `
    + "Change it as ruled.";
}

const RULED_ON = "The brief as ruled on: ";

/** Ruled against: the brief has changed since, and the maker says so. */
const reworked = (t: MarketingTalk, work: unknown, made?: string) => {
  const was = t.turns!.filter((x) => x.text.startsWith(RULED_ON)).at(-1);
  return !!made?.trim() && !!was
    && was.text.slice(RULED_ON.length) !== marketingMarkOf(work);
};

/** Before the reviewer reads: what the onboarding agent said it
 * changed answers the talk. Returns the points still open, for the
 * reviewer; `silent` where the talk waits and the agent said nothing. */
export async function marketingIntakeAsked(store: MarketingStore,
  c: { client: string; order: string; words?: string | undefined;
    work: unknown; at: string }):
  Promise<{ open: string[]; silent: boolean; unread?: string }> {
  const read = await latest(store, c.client,
    intakeIds(c.client, c.order)).catch((x) => unread(x, (why) => why));
  if (typeof read === "string") {
    await marketingUnreadTell(store, c.client, c.at);
    return { open: [], silent: true, unread: read };
  }
  const { t } = read;
  if (!t) return { open: [], silent: false };
  // ruled not to stand: nothing is read until the brief is reworked
  if (marketingTalkDue(t)) {
    return reworked(t, c.work, c.words)
      ? { open: [t.answer!], silent: false } : { open: [], silent: true };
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
async function judged(store: MarketingStore,
  c: { client: string; order: string; enough: boolean; gaps: string[];
    words?: string | undefined; made?: string | undefined; work: unknown;
    at: string;
    /** The draft judged, as the ruler reads it. */
    draft: string;
    /** What the client typed in forms, and the chat in hand. */
    form?: object | undefined; said?: readonly { from: string;
      text: string; at: string }[] | undefined },
  ruler?: MarketingIntakeRuler):
  Promise<{ enough: boolean; held: string | null }> {
  const ids = intakeIds(c.client, c.order);
  // the refusal is the reviewer's turn: its gaps, else its words
  const refusal = c.gaps.join("; ").trim() || c.words?.trim();
  if (!c.enough && !refusal) {
    throw new Error("the reviewer gave no words on what is missing");
  }
  const { id, t: was } = c.enough ? await latest(store, c.client, ids)
    : await refusedOn(store, c.client, ids);
  // the act is the maker's word, a changed brief and the reviewer's yes
  if (was && marketingTalkDue(was)) {
    const done = c.enough && reworked(was, c.work, c.made)
      ? marketingTalkActed(was, { words: marketingSaid(c.made!) }, c.at)
      : null;
    if (done?.ok) await save(store, done.talk);
    const held = marketingTalkHeld([done?.ok ? done.talk : was]);
    return { enough: held === null, held };
  }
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
      seen: async () => ({ brief: `${MARKETING_NO_BRIEF_YET} The list `
        + `as filled so far: ${c.draft}`,
        client: await marketingRulerWords(store, c.client, c.order,
          c.form, c.said),
        work: c.draft }),
      ...(ruler.takeBack
        ? { takeBack: marketingRuling(ruler.takeBack) } : {}),
      rule: marketingRuling(async (x: MarketingTalk, s?: MarketingSeen) => {
        const r = await ruler.rule(x, s!);
        return { words: r.words, stands: r.enough,
          points: (r as { points?: unknown }).points };
      }) };
    let last: MarketingTalk = t;
    const keep = async (x: MarketingTalk) => {
      const w = await save(store, last = x);
      if (!w.ok) throw new Error(`the talk was not stored: ${w.message}`);
    };
    try {
      t = await marketingTalkUp(t, seats, () => c.at, keep);
    } catch (e) {
      // a silent manager fails no run: the talk is held for the clock
      t = heldForRuler<MarketingTalk>({ marketingTalkCalls,
        marketingTalkMute, marketingTalkNotYet, marketingTalkSilenced },
      last, c.at, e, t);
    }
    // a ruling stored before this run says whether the brief stands
    enough = t.stands === true;
  }
  if (t && marketingTalkDue(t)) {
    t = marketingTalkOnRuling(t, INTAKE_ANSWERS,
      RULED_ON + marketingMarkOf(c.work), c.at);
  }
  if (t) await save(store, t);
  const held = marketingTalkHeld([t]);
  return { enough: enough && held === null, held };
}

export async function marketingIntakeJudged(store: MarketingStore,
  c: Parameters<typeof judged>[1], ruler?: MarketingIntakeRuler):
  Promise<{ enough: boolean; held: string | null }> {
  return judged(store, c, ruler).catch((x) => unread(x, async (why) => {
    await marketingUnreadTell(store, c.client, c.at);
    return { enough: false, held: why };
  }));
}

// ---- attempt-judge -------------------------------------------------

const JUDGE = "quality-reviewer";

const attemptIds = (client: string, piece: string, asset: string) =>
  (n: number) => marketingKeyedId("talk", client, "attempt", piece, asset,
    ...nth(n));

/** True on the maker's own task for this talk, where it may make. */
export async function marketingAttemptTalkTask(env: MarketingToolEnv,
  i: Pick<MarketingMediaMakeInput, "piece" | "asset">) {
  if (env.run.task.artifact !== ("consult" as never)
    || i.asset === undefined) return false;
  const { id } = await latest(env.ports.store, env.run.client,
    attemptIds(env.run.client, i.piece, i.asset));
  return env.run.task.key === id;
}

/** Store the talk, then the tasks of its next move. */
async function follow(env: MarketingToolEnv, t: MarketingTalk,
  moved?: string) {
  const now = await env.ports.clock.now();
  if (!now.ok) return marketingRefuse("store-failed", "no clock");
  const r = await env.ports.store.transaction(t.client, async (tx) => {
    const had = await marketingKept(tx, t.client, "consult", t.id);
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

const stored = async (env: MarketingToolEnv,
  a: Pick<MakeAttempt, "piece" | "asset">) =>
  (await latest(env.ports.store, env.run.client,
    attemptIds(env.run.client, a.piece, a.asset))).t;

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
  const read = await stored(env, { piece: i.piece, asset: i.asset })
    .then((t) => ({ t }), (x) => unread(x, (why) => ({ why })));
  if ("why" in read) {
    await tell(env);
    return `${read.why}: nothing is made or accepted; try again`;
  }
  const { t } = read;
  if (!t) return null;
  const rereads = marketingTalkDue(t) && marketingTalkFiled(t);
  if (t.ruler !== undefined && !rereads) return null;
  const owed = rereads ? marketingTalkReader(t) : t.state === "open" ? t.to
    : t.state === "answered" ? t.asker : null;
  return owed !== env.run.agent ? null : "a talk on this asset waits for "
    + "you: give `words`, your own words to the other seat: each point, "
    + "in full";
}

/** A ruled attempt made again with other bytes waits for the
 * reviewer's verdict. */
async function remade(env: MarketingToolEnv, t: MarketingTalk,
  a: MakeAttempt, before: readonly MakeAttempt[]) {
  if (t.to !== env.run.agent
    || !await marketingNewBytes(env, a, before)) return;
  const m = marketingTalkFile(t, `attempt ${a.attempt} of ${a.asset}`, a.at);
  if (!m.ok) return;
  // the reviewer is given its own task to judge it: theirs may have ended
  const talk = { ...m.talk };
  const at = { now: a.at, period: env.run.task.period! };
  const w = await env.ports.store.transaction(t.client, async (tx) => {
    const got = await tx.get(t.client, "consult", t.id);
    if (!got.ok || !await marketingActRead(tx, talk, at)) {
      return marketingRefuse("store-failed", "no task to judge it");
    }
    return tx.replace(t.client, "consult", talk, got.version);
  });
  if (!w.ok) throw new Error(`the talk was not stored: ${w.message}`);
}

/** The reviewer's verdict on the attempt made after the ruling. */
async function reread(env: MarketingToolEnv, t: MarketingTalk,
  accepted: boolean, words: string, at: string) {
  const m = marketingTalkRead(t, JUDGE, accepted, marketingSaid(words), at);
  if (!m.ok) throw new Error(`talk ${t.id}: ${m.why}`);
  const w = await save(env.ports.store, m.talk);
  if (!w.ok) throw new Error(`the talk was not stored: ${w.message}`);
  if (!accepted) await marketingActHeld(env.ports.store, m.talk, at);
}

/** The maker's words on an open talk it owes an answer in. */
const owes = (t: MarketingTalk, who: string) =>
  t.state === "open" && t.ruler === undefined && t.to === who;

/** Words kept over an unread talk are filed now that it reads. */
async function fileSaid(env: MarketingToolEnv, a: MakeAttempt,
  t: MarketingTalk | undefined) {
  if (!a.said || !t || !owes(t, a.by ?? "generation-specialist")) return t;
  const answered = marketingTalkMended(t, a.said, a.at);
  if (answered === t) return t;
  const filed = await follow(env, answered);
  if (!filed.ok) {
    throw new Error(`the words were not filed: ${filed.message}`);
  }
  return stored(env, a);
}

/** The maker's next attempt answers the reviewer's refusal. False where
 * the talk could not be read: the caller keeps the words for later. */
export async function marketingAttemptAnswered(env: MarketingToolEnv,
  a: MakeAttempt, words: string | undefined,
  before: readonly MakeAttempt[]): Promise<boolean> {
  const read = await stored(env, a)
    .then((t) => ({ t }), (x) => unread(x, () => null));
  // unread: the talk stays open and owed, so it holds what it holds
  if (read === null) {
    await tell(env);
    return false;
  }
  const { t } = read;
  if (t && marketingTalkDue(t)) {
    await remade(env, t, a, before);
    return true;
  }
  if (!t || !owes(t, env.run.agent)) return true;
  // made from another task: the one asking for it is done, or it would
  // pay for the same thing again
  const answered = marketingTalkMended(t, words ?? "", a.at);
  if (answered === t) return true;
  await follow(env, answered,
  t.consultTask === env.run.task.id ? undefined : t.consultTask);
  return true;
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
  const ids = attemptIds(env.run.client, a.piece, a.asset);
  const read = await (refused === null
    ? latest(env.ports.store, env.run.client, ids)
    : refusedOn(env.ports.store, env.run.client, ids))
    .catch((x) => unread(x, (why) => why));
  if (typeof read === "string") {
    await tell(env);
    throw new Error(`the verdict was not filed: ${read}`);
  }
  const { id } = read;
  const was = await fileSaid(env, a, read.t);
  // a retry after the decision was filed: this attempt is refused once
  if (refused !== null && was?.turns.some((x) =>
    x.text.startsWith(`${refusalOf(a)}:`))) return;
  const now = await env.ports.clock.now();
  if (!now.ok) return;
  if (was && marketingTalkDue(was) && marketingTalkFiled(was)) {
    const said = refused?.said ?? words;
    if (said?.trim()) {
      await reread(env, was, refused === null, said, now.instant);
    }
    return;
  }
  const t = marketingTalkVerdict(was, { id, client: env.run.client,
    channel: "attempt-judge", opener: JUDGE,
    answerer: a.by ?? "generation-specialist", at: now.instant, words,
    open: refused === null ? null : marketingSaid(refused.said),
    ...(refused === null ? {}
      : { found: `${refusalOf(a)}: ${refused.cause}` }) });
  if (!t || (was && t === was)) return;
  const fresh = was === undefined || was.state === "confirmed";
  const filed = await follow(env, fresh ? { ...t, askerTask: env.run.task.id,
    consultTask: env.run.task.id,
    ...(env.run.task.jobNumber === undefined ? {}
      : { jobNumber: env.run.task.jobNumber }) } : t);
  if (!filed.ok) {
    throw new Error(`the verdict was not filed: ${filed.message}`);
  }
}
