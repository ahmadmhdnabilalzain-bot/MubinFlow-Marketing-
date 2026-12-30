// Filing the hosting answer, each adjustment round, the client's final
// approval and the live check of a website job (LEDGER 4lo). Each is
// one record and one history event in one transaction.
import { marketingFiledFor, marketingUnfiled } from "./chat-once";
import {
  MARKETING_BUILD_MAKER, MARKETING_BUILD_REVIEWER,
} from "./job-adjust";
import type {
  MarketingAdjustmentRound, MarketingFinalApproval, MarketingJobBy,
  MarketingJobHosting, MarketingLiveCheck, MarketingSiteBar,
} from "@payroll/contract";
import {
  marketingRoundKey, marketingStepRecordKey,
  MARKETING_REVISION_ROUNDS,
  MARKETING_ROUNDS_USED_MESSAGE,
} from "@payroll/contract";
import { marketingOk, marketingRefuse, type MarketingAnswer }
  from "../ports/common";
import { marketingLogIn, type MarketingJobEnv } from "./job";
import { marketingCloseNoHostIn } from "./client-followup";
import type { MarketingStoreOps } from "../ports/store";
import { marketingVisualProblems } from "./floor-gate";
import { marketingEnsureReferences } from "./references";

type A = Promise<MarketingAnswer<object, string>>;
type Env = MarketingJobEnv;

/** One transaction on a job of this client: the service checks that
 * the client given owns the job before it writes anything. */
function onJob<T extends object>(env: Env, client: string, job: string,
  work: (tx: MarketingStoreOps) => Promise<MarketingAnswer<T, string>>):
  Promise<MarketingAnswer<T, string>> {
  return env.store.transaction(client, async (tx) => {
    const own = await tx.get(client, "job", job);
    return own.ok ? work(tx)
      : marketingRefuse("no-job", "this client has no such job");
  });
}

/** Records where the site is hosted, who the registrar is, and who
 * holds the DNS. The client may correct it: the newest stands. */
export function marketingRecordHosting(env: Env, h: MarketingJobHosting): A {
  return onJob(env, h.client, h.jobNumber, async (tx) => {
    const had = await tx.get(h.client, "job-hosting", h.jobNumber);
    const put = had.ok
      ? await tx.replace(h.client, "job-hosting", h, had.version)
      : await tx.create(h.client, "job-hosting", h);
    if (!put.ok) return put;
    const ev = await marketingLogIn(tx, env.now, { client: h.client,
      job: h.jobNumber, by: h.by, kind: "hosting-recorded",
      ref: h.host, what: `Hosting: ${h.host}, registrar ${h.registrar}, `
        + `DNS at ${h.dnsHolder}` });
    if (!ev.ok) return ev;
    if (h.host === "none-yet") return marketingOk();
    return marketingConnected(tx, env.now, h);
  });
}

/** A real host named for a delivered job: the "no host yet" follow-up
 * closes, and the closing stands in the job's history (LEDGER 4qt). */
async function marketingConnected(tx: MarketingStoreOps,
  now: () => string, h: MarketingJobHosting): A {
  const r = await marketingCloseNoHostIn(tx, h.client, h.jobNumber,
    now(), `${h.by.kind}:${h.by.id}`);
  if (!r.ok || !r.closed) return r;
  const ev = await marketingLogIn(tx, now, { client: h.client,
    job: h.jobNumber, by: h.by, kind: "follow-up", ref: "no-host-yet",
    what: `Follow-up closed: the client named a host (${h.host})` });
  return ev.ok ? marketingOk() : ev;
}

type Ask = Pick<MarketingAdjustmentRound, "client" | "jobNumber"
  | "request" | "paidBy" | "answers">;

/** A client asks for a change: the next round, not yet done. */
export function marketingAskAdjustment(env: Env, by: MarketingJobBy,
  a: Ask): Promise<MarketingAnswer<{ round: number }, string>> {
  return onJob(env, a.client, a.jobNumber, (tx) =>
    marketingAskAdjustmentIn(tx, env.now, by, a));
}

/** The same inside a transaction already open, on a job the caller has
 * found to be the client's. */
export async function marketingAskAdjustmentIn(tx: MarketingStoreOps,
  now: () => string, by: MarketingJobBy, a: Ask):
  Promise<MarketingAnswer<{ round: number }, string>> {
  const all = await tx.list(a.client, "job-adjustment",
    (x) => x.jobNumber === a.jobNumber);
  if (!all.ok) return all;
  const rounds = all.records.map((x) => x.record);
  const had = marketingFiledFor(rounds, a.answers,
    (r) => r.request === a.request);
  if (had) return marketingOk({ round: had.round });
  if (all.records.some((x) => !x.record.done)) return marketingRefuse(
    "round-open", "the last change is not done yet");
  const round = all.records.reduce((m, x) =>
    Math.max(m, x.record.round), 0) + 1;
  if (round > MARKETING_REVISION_ROUNDS) return marketingRefuse(
    "rounds-used", MARKETING_ROUNDS_USED_MESSAGE);
  const answers = marketingUnfiled(rounds, a.answers);
  const rec: MarketingAdjustmentRound = { ...a, round,
    ...(answers?.length ? { answers } : {}),
    of: MARKETING_REVISION_ROUNDS, askedAt: now(), done: false };
  const put = await tx.create(a.client, "job-adjustment", rec);
  if (!put.ok) return put;
  const ev = await marketingLogIn(tx, now, { client: a.client,
    job: a.jobNumber, by, kind: "adjustment", ref: `round ${round}`,
    what: `Round ${round} of ${
      MARKETING_REVISION_ROUNDS} asked: ${a.request}` });
  return ev.ok ? marketingOk({ round }) : ev;
}


/** True when the round's change was made and the reviewer passed it. */
async function roundPassed(tx: MarketingStoreOps,
  k: { client: string; jobNumber: string; round: number }) {
  const step = (kind: "make" | "review", role: string) => tx.get(k.client,
    "step-record", marketingStepRecordKey({ jobNumber: k.jobNumber,
      artifact: "website-build", kind, role, round: k.round }));
  const [made, checked] = [await step("make", MARKETING_BUILD_MAKER),
    await step("review", MARKETING_BUILD_REVIEWER)];
  return made.ok && made.record.done && checked.ok && checked.record.done
    && checked.record.verdict === "approved";
}

/** The round is done, with what was changed: only after the reviewer's
 * pass, whoever asks (marketingAdjustmentReviewed calls it). */
export function marketingDoneAdjustment(env: Env, by: MarketingJobBy,
  k: { client: string; jobNumber: string; round: number },
  change: string): A {
  return onJob(env, k.client, k.jobNumber, async (tx) => {
    const key = marketingRoundKey(k);
    const got = await tx.get(k.client, "job-adjustment", key);
    if (!got.ok) return marketingRefuse("no-round", "no such round");
    if (got.record.done) {
      return marketingRefuse("round-done", "that round is already done");
    }
    if (!await roundPassed(tx, k)) {
      return marketingRefuse("not-passed", "a round is done only on the "
        + `${MARKETING_BUILD_REVIEWER}'s pass of the change`);
    }
    const next: MarketingAdjustmentRound = { ...got.record, change,
      done: true, doneAt: env.now() };
    const put = await tx.replace(k.client, "job-adjustment", next,
      got.version);
    if (!put.ok) return put;
    const ev = await marketingLogIn(tx, env.now, { client: k.client,
      job: k.jobNumber, by, kind: "adjustment", ref: `round ${k.round}`,
      what: `Round ${k.round} done: ${change}` });
    return ev.ok ? marketingOk() : ev;
  });
}

/** How the refusal for a change still open begins. */
export const MARKETING_CHANGE_OPEN = "adjustment round ";

/** The client's approval of the final version, written once. Only the
 * client gives it (4lo): an agent's record of it is refused. It is also
 * refused until the page has passed the floor beside the whole
 * reference list (4nt), or, on our own site, the owner passed it. */
export function marketingFinalApproval(env: Env, by: MarketingJobBy,
  a: MarketingFinalApproval): A {
  if (by.kind !== "client") {
    return Promise.resolve(marketingRefuse("not-the-client",
      "only the client approves the final version"));
  }
  marketingEnsureReferences({ evidence: true });
  return onJob(env, a.client, a.jobNumber, async (tx) => {
    // a change asked for is made and shown before anything is approved
    const rounds = await tx.list(a.client, "job-adjustment", (x) =>
      x.jobNumber === a.jobNumber);
    if (!rounds.ok) return rounds;
    const open = rounds.records.find((x) => !x.record.done);
    if (open) {
      return marketingRefuse("not-ready",
        `${MARKETING_CHANGE_OPEN}${open.record.round} is not done`);
    }
    const floor = env.ownerPassed === a.version ? []
      : await marketingVisualProblems(tx, a.client, { kind: "page",
        subject: a.jobNumber, version: `v${a.version}` }, env.evidence,
      "put to the client for approval");
    if (floor.length > 0) {
      return marketingRefuse("floor-gate", floor.join("; "));
    }
    const had = await tx.list(a.client, "job-approval", (x) =>
      x.jobNumber === a.jobNumber && x.version === a.version);
    if (!had.ok) return had;
    // only the newest counts: a change and back is approved again
    const last = had.records.map((x) => x.record)
      .sort((x, y) => x.at.localeCompare(y.at)).at(-1);
    const voided = env.voidedAt !== undefined && last !== undefined
      && last.at <= env.voidedAt;
    if (last && last.fingerprint === a.fingerprint && !voided) {
      return marketingRefuse("exists", "this version is already approved");
    }
    const put = await tx.create(a.client, "job-approval", a);
    if (!put.ok) return put;
    const ev = await marketingLogIn(tx, env.now, { client: a.client,
      job: a.jobNumber, by, kind: "client-approval",
      ref: `v${a.version}`, what: `Final version ${a.version} approved `
        + `by ${a.approvedBy.name}` });
    return ev.ok ? marketingOk() : ev;
  });
}

/** Files the result of the live check of the deployed site. */
export function marketingFileLiveCheck(env: Env, by: MarketingJobBy,
  c: MarketingLiveCheck): A {
  return onJob(env, c.client, c.jobNumber, async (tx) => {
    const put = await tx.create(c.client, "job-live-check", c);
    if (!put.ok) return put;
    const ev = await marketingLogIn(tx, env.now, { client: c.client,
      job: c.jobNumber, by, kind: "live-check", ref: c.domain,
      what: `Live check of ${c.domain} ${c.passed ? "passed" : "failed"}`
        + ` at version ${c.version}` });
    return ev.ok ? marketingOk() : ev;
  });
}

/** Files the site bar result of a build version (LEDGER 4el, 4iq). */
export function marketingFileSiteBar(env: Env, by: MarketingJobBy,
  b: MarketingSiteBar): A {
  return onJob(env, b.client, b.jobNumber, async (tx) => {
    const put = await tx.create(b.client, "job-site-bar", b);
    if (!put.ok) return put;
    const fails = b.results.filter((r) => r.status === "FAIL").length;
    const ev = await marketingLogIn(tx, env.now, { client: b.client,
      job: b.jobNumber, by, kind: "live-check", ref: `v${b.version}`,
      what: `Site bar of version ${b.version} filed: ${fails} failing` });
    return ev.ok ? marketingOk() : ev;
  });
}
