// The adjustments of a built website (LEDGER 4lo, 4lc): who may ask,
// and the chain that follows an ask. Code holds the order: a change is
// asked only on a built, not yet approved site, within the rounds the
// order allows; the web developer makes it; the reviewer the roster
// names for the build checks it; only then is the round done and the
// changed build back with the client.
import {
  MARKETING_REVISION_ROUNDS,
  MARKETING_ROUNDS_USED_MESSAGE, marketingModelOf, marketingStepRecordKey,
  type MarketingJobBy,
  MARKETING_ARTIFACTS, marketingRoundKey,
} from "@payroll/contract";
import { marketingOk, marketingRefuse, type MarketingAnswer }
  from "../ports/common";
import type { MarketingStoreOps } from "../ports/store";
import {
  marketingCloseStep, marketingLogIn, marketingReopenStep,
  marketingStartJobStep,
  type MarketingJobEnv, type MarketingStepKey,
} from "./job";
import {
  marketingDoneAdjustment,
} from "./job-launch";
import {
  marketingBuildRef, marketingBuildUnproven,
} from "./build-new";
import {
  marketingBuildTalk, marketingBuildTalkId, type MarketingBuildMove,
} from "./talks-s";

const BUILD = MARKETING_ARTIFACTS.find((a) => a.id === "website-build");
/** Who makes a build and who reviews it, from the roster. */
export const MARKETING_BUILD_MAKER: string = BUILD?.producer
  ?? "web-developer";
export const MARKETING_BUILD_REVIEWER: string = BUILD?.reviewers[0]
  ?? "quality-reviewer";

/** The rounds of change an order includes: two, and no more (LEDGER
 * 4qr). A third is refused as a round; nothing is priced for it
 * (LEDGER 4qq). One place, so the form and the chat share it. */
export const MARKETING_ADJUSTMENT_ROUNDS: number =
  MARKETING_REVISION_ROUNDS;


type A<T extends object = object> = Promise<MarketingAnswer<T, string>>;

const unread = { code: "read-failed",
  message: "the job's records could not be read: try again" };

/** The refusal when a change may not be asked now, or null. A record
 * that cannot be read refuses; nothing passes on a failed read. Every
 * round counts, whoever opened it: the order allows two. */
export async function marketingAdjustmentRefusal(s: MarketingStoreOps,
  client: string, job: string, allowed = MARKETING_ADJUSTMENT_ROUNDS):
  Promise<{ code: string; message: string } | null> {
  const docs = await s.list(client, "document", (d) => d.jobNumber === job
    && d.envelope.artifact === "website-build");
  if (!docs.ok) return unread;
  const built = docs.records.reduce((m, d) =>
    Math.max(m, d.record.envelope.version), 0);
  if (built === 0) return { code: "no-build",
    message: "there is no build to change yet" };
  const ap = await s.list(client, "job-approval",
    (x) => x.jobNumber === job && x.version === built);
  if (!ap.ok) return unread;
  if (ap.records.length > 0) return { code: "approved",
    message: "the client has approved this version; no more changes" };
  const rounds = await s.list(client, "job-adjustment",
    (x) => x.jobNumber === job);
  if (!rounds.ok) return unread;
  const all = rounds.records;
  if (all.some((r) => !r.record.done)) return { code: "round-open",
    message: "the last change is not done yet" };
  if (all.length >= Math.min(allowed, MARKETING_REVISION_ROUNDS)) {
    return { code: "rounds-used", message: MARKETING_ROUNDS_USED_MESSAGE };
  }
  return null;
}

/** Rounds still left on the job. */
export async function marketingRoundsLeft(s: MarketingStoreOps,
  client: string, job: string, allowed = MARKETING_ADJUSTMENT_ROUNDS):
  Promise<number> {
  const r = await s.list(client, "job-adjustment",
    (x) => x.jobNumber === job);
  return r.ok ? Math.max(0, Math.min(allowed, MARKETING_REVISION_ROUNDS)
    - r.records.length) : 0;
}

type K = { client: string; job: string; round: number };
const key = (k: K, kind: "make" | "review", role: string):
MarketingStepKey => ({ client: k.client, job: k.job,
  artifact: "website-build", kind, role, round: k.round });

/** The web developer has made the round's change: its make step closes
 * and the reviewer's step opens. The round stays open: it is done only
 * when the reviewer approves. */
export async function marketingAdjustmentMade(env: MarketingJobEnv,
  k: K, by: MarketingJobBy, change: string): A {
  if (by.kind !== "agent" || by.id !== MARKETING_BUILD_MAKER) {
    return marketingRefuse("not-the-maker",
      `only the ${MARKETING_BUILD_MAKER} makes the change`);
  }
  if (change.trim() === "") {
    return marketingRefuse("no-change", "say what was changed");
  }
  const started = await makeStarted(env, k, by);
  if (!started.ok) return started;
  const made = await marketingCloseStep(env,
    key(k, "make", MARKETING_BUILD_MAKER), by, "approved");
  if (!made.ok) return made;
  const open = await reviewOpens(env, k);
  return open.ok ? told(env, k, "made", change) : open;
}

/** The maker's step of an open round, started where the ask made none;
 * a round never asked, or already done, takes no change. */
async function makeStarted(env: MarketingJobEnv, k: K,
  by: MarketingJobBy): A {
  const rounds = await env.store.list(k.client, "job-adjustment",
    (x) => x.jobNumber === k.job && x.round === k.round);
  if (!rounds.ok) return marketingRefuse(unread.code, unread.message);
  const round = rounds.records[0]?.record;
  if (!round) return marketingRefuse("no-round", "no such round");
  if (round.done) {
    return marketingRefuse("round-done", "that round is already done");
  }
  const mk = key(k, "make", MARKETING_BUILD_MAKER);
  const had = await env.store.get(k.client, "step-record",
    marketingStepRecordKey({ jobNumber: k.job, ...mk }));
  if (had.ok) return marketingOk();
  const r = await marketingStartJobStep(env, mk, by,
    marketingModelOf(MARKETING_BUILD_MAKER), 1);
  return r.ok ? marketingOk() : r;
}

/** The talk of this round's check (the closed loop). */
async function told(env: MarketingJobEnv, k: K,
  move: MarketingBuildMove, words: string, handed?: string): A {
  const r = await marketingBuildTalk(env.store, { ...k, now: env.now(),
    maker: MARKETING_BUILD_MAKER, reviewer: MARKETING_BUILD_REVIEWER,
    handed }, move, words);
  return r.ok ? marketingOk() : marketingRefuse(r.code, r.message);
}

/** The hash of the build handed over, kept beside the verdict. */
async function judged(env: MarketingJobEnv, k: K, by: MarketingJobBy,
  handed: string, verdict: string): A {
  const r = await env.store.transaction(k.client, (tx) =>
    marketingLogIn(tx, env.now, { client: k.client, job: k.job, by,
      kind: "adjustment", ref: marketingBuildRef(handed),
      what: `Round ${k.round}: ${verdict} on this build` }));
  return r.ok ? marketingOk() : r;
}

/** The reviewer's step of a round: started, or opened again after a
 * change was asked for. */
async function reviewOpens(env: MarketingJobEnv, k: K): A {
  const rk = key(k, "review", MARKETING_BUILD_REVIEWER);
  const by = { kind: "agent", id: MARKETING_BUILD_REVIEWER } as const;
  const had = await env.store.get(k.client, "step-record",
    marketingStepRecordKey({ jobNumber: k.job, ...rk }));
  // passed already, the round not yet marked done: nothing to open again
  if (had.ok && had.record.done && had.record.verdict === "approved") {
    return marketingOk();
  }
  const r = !had.ok
    ? await marketingStartJobStep(env, rk, by,
      marketingModelOf(MARKETING_BUILD_REVIEWER), 1)
    : had.record.done ? await marketingReopenStep(env, rk, by) : had;
  return r.ok ? marketingOk() : r;
}

/** The reviewer's verdict on the change, in its own words. Approved:
 * the round is done with the change (`made`) on record, and the build
 * goes back to the client. Otherwise the round stays open and a talk
 * with the maker opens: the reviewer's later pass confirms it, a new
 * ask reopens it. `handed` is the hash of the build the code handed the
 * reviewer. After a ruling against, a pass of an unchanged build closes
 * nothing: `held` says why, and the account manager is told. */
export async function marketingAdjustmentReviewed(env: MarketingJobEnv,
  k: K, by: MarketingJobBy, verdict: "approved" | "changes-asked",
  words: string, made = words, handed?: string):
  A<{ backToClient: boolean; held?: string }> {
  if (by.kind !== "agent" || by.id !== MARKETING_BUILD_REVIEWER) {
    return marketingRefuse("not-the-reviewer",
      `only the ${MARKETING_BUILD_REVIEWER} reviews the change`);
  }
  // the verdict is filed as the reviewer's turn: its own words, or none
  if (words.trim() === "") {
    return marketingRefuse("no-words",
      "give the verdict in your own words: what you saw, what to change");
  }
  const held = verdict !== "approved" ? null
    : await marketingBuildUnproven(env.store, k.client, k.job,
      marketingBuildTalkId(k.client, k.job, k.round), handed);
  if (handed !== undefined) {
    const j = await judged(env, k, by, handed, verdict);
    if (!j.ok) return j;
  }
  if (held !== null) {
    const t = await told(env, k, "passed", words, handed);
    return t.ok ? marketingOk({ backToClient: false, held }) : t;
  }
  const closed = await marketingCloseStep(env,
    key(k, "review", MARKETING_BUILD_REVIEWER), by, verdict);
  if (!closed.ok) return closed;
  if (verdict !== "approved") {
    const t = await told(env, k, "asked", words);
    return t.ok ? marketingOk({ backToClient: false }) : t;
  }
  const t = await told(env, k, "passed", words, handed);
  if (!t.ok) return t;
  const done = await marketingDoneAdjustment(env, by,
    { client: k.client, jobNumber: k.job, round: k.round }, made);
  return done.ok ? marketingOk({ backToClient: true }) : done;
}

/** A round the Account Manager settled: closed with nothing changed, no
 * pass claimed, the site as the client had it. */
export async function marketingAdjustmentSettled(env: MarketingJobEnv,
  k: K): A {
  return env.store.transaction(k.client, async (tx) => {
    const got = await tx.get(k.client, "job-adjustment", marketingRoundKey(
      { jobNumber: k.job, round: k.round }));
    if (!got.ok) return marketingRefuse("no-round", "no such round");
    if (got.record.done) return marketingOk();
    const put = await tx.replace(k.client, "job-adjustment", { ...got.record,
      change: "Not made: the site stays as it was.", done: true,
      doneAt: env.now() }, got.version);
    if (!put.ok) return put;
    const ev = await marketingLogIn(tx, env.now, { client: k.client,
      job: k.job, by: { kind: "agent", id: "account-manager" },
      kind: "adjustment", ref: `round ${k.round}`,
      what: `Round ${k.round} settled: not made` });
    return ev.ok ? marketingOk() : ev;
  });
}
