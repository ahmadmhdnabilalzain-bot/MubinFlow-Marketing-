// Share S of the closed loop: the talks of a lesson decision, of the
// check of a changed site and of a support matter passed up. The rule
// is the engine's (talks.ts); here the talk is written with the store.
import { marketingDayPeriodKey } from "@payroll/contract";
import {
  marketingSaid,
  marketingTalkAgain,
  marketingTalkDue, marketingTalkFile, marketingTalkFiled,
  marketingTalkRead, marketingTalkAnswer, marketingTalkConfirm,
  marketingTalkOpen, marketingTalkRule, marketingTalkUnclear,
  marketingTalkVague,
  type MarketingTalk,
  type MarketingTalkStart,
} from "@payroll/engine/marketing";
import {
  marketingOk, marketingRefuse, type MarketingStore, type MarketingStoreOps,
} from "../ports";
import { marketingNewBuild } from "./build-new";
import { marketingKeyedId } from "./common";
import { marketingGulfDay, marketingPeriodAt } from "./period-at";
import { marketingTalkFollow } from "./talks";
import { marketingTalkHeldAlarm } from "./talks-held";

type At = { now: string; period: string };

/** The period the service walks for this client now. */
export const marketingTalkPeriod = async (
  store: Pick<MarketingStoreOps, "list">, client: string, now: string) =>
  await marketingPeriodAt(store, client, marketingGulfDay(now))
    ?? marketingDayPeriodKey(marketingGulfDay(now));

/** A matter told to the other side: with its words the talk opens
 * answered and the opener is given the task to confirm it; with none it
 * opens as a question still to be answered. Told once. */
export async function marketingTalkTell(store: MarketingStore,
  i: Omit<MarketingTalkStart, "answered">
    & { answered?: string | undefined }, at: At) {
  const { answered, ...start } = i;
  const talk = marketingTalkOpen({ ...start,
    question: marketingSaid(i.question),
    ...answered === undefined ? {}
      : { answered: marketingSaid(answered) } }, at.now);
  return store.transaction(talk.client, async (tx) => {
    const made = await tx.create(talk.client, "consult", talk);
    if (!made.ok) {
      return made.code === "exists" ? marketingOk({}) : made;
    }
    const got = await tx.get(talk.client, "consult", talk.id);
    if (!got.ok) return got;
    const bad = await marketingTalkFollow(tx, talk, got.version, at);
    return bad ?? marketingOk({});
  });
}

export type MarketingBuildCheck = { client: string; job: string;
  round: number; maker: string; reviewer: string; now: string };
/** The reviewer asks a change, the maker says it is made, or the
 * reviewer passes it: that pass is the confirmation. A talk gone up is
 * ruled, and each side confirms in its own words (`by`). */
export type MarketingBuildMove =
  "asked" | "made" | "passed" | "ruled" | "confirmed" | "unclear";

const next = (t: MarketingTalk, i: MarketingBuildCheck,
  move: MarketingBuildMove, words: string, by: string,
  stands?: boolean, built?: string | null) => {
  // after "does not stand": the maker hands a change in, then the
  // reviewer's pass is the act, only where a new build is filed and
  // the pass names its content
  if (move !== "confirmed" && move !== "ruled" && marketingTalkDue(t)) {
    if (move === "made") return marketingTalkFile(t, words, i.now);
    if (move === "passed" && (!built || !words.includes(built))) {
      return { ok: false as const, unproven: true,
        why: built ? `the pass does not name the new build ${built}`
          : "no build with new content was filed after the ruling" };
    }
    if (marketingTalkFiled(t) && (move === "passed" || move === "asked")) {
      return marketingTalkRead(t, i.reviewer, move === "passed", words,
        i.now);
    }
    if (move === "passed") {
      return { ok: false as const, why: "no change was handed in" };
    }
  }
  if (move === "made") {
    return marketingTalkAnswer(t, i.maker, words, i.now);
  }
  // a ruling that does not say whether the work stands, counted
  if (move === "unclear") {
    return { ok: true as const, talk: marketingTalkVague(t, by, i.now) };
  }
  if (move === "asked") {
    return marketingTalkAgain(t, i.reviewer, words, i.now);
  }
  if (move === "ruled") {
    return marketingTalkRule(t, by, words, i.now, stands);
  }
  return marketingTalkConfirm(t, move === "passed" ? i.reviewer : by,
    words, i.now);
};

/** The talk of a round's check. */
export const marketingBuildTalkId = (client: string, job: string,
  round: number) =>
  marketingKeyedId("talk-build", client, job, String(round));

type Tx = Parameters<Parameters<MarketingStore["transaction"]>[1]>[0];
/** The same transaction, whose new tasks name the talk's job: the
 * folder of a job takes no record without one. */
const inJob = (tx: Tx, job: string): Tx => ({ ...tx,
  create: ((c: string, col: string, rec: object) => tx.create(c,
    col as never, (col === "task" ? { ...rec, jobNumber: job }
      : rec) as never)) as Tx["create"] });

/** One move of the talk of a round's check. A move the talk does not
 * wait for (a repeat, a ruling still out) changes nothing. A talk gone
 * up gets its tasks: the ruler's, then each side's. */
export async function marketingBuildTalk(store: MarketingStore,
  i: MarketingBuildCheck, move: MarketingBuildMove, said: string,
  by = i.reviewer, stands?: boolean) {
  if (move === "ruled" && typeof stands !== "boolean") {
    return marketingRefuse("invalid-input",
      "a ruling says whether the work stands: true or false");
  }
  const id = marketingBuildTalkId(i.client, i.job, i.round);
  const words = marketingSaid(said);
  const period = await marketingTalkPeriod(store, i.client, i.now);
  const was = await store.get(i.client, "consult", id);
  const ruled = was.ok && move === "passed" && marketingTalkDue(was.record)
    ? was.record.turns.filter((x) => x.kind === "ruling").at(-1) : undefined;
  const built = ruled
    ? await marketingNewBuild(store, i.client, i.job, ruled.at) : null;
  return store.transaction(i.client, async (tx) => {
    const got = await tx.get(i.client, "consult", id);
    if (!got.ok) {
      if (got.code !== "not-found") return got;
      if (move !== "asked") return marketingOk({});
      const made = await tx.create(i.client, "consult", marketingTalkOpen({
        id, client: i.client, channel: "build-review", opener: i.reviewer,
        to: i.maker, question: words, jobNumber: i.job }, i.now));
      return made.ok ? marketingOk({}) : made;
    }
    const m = next(got.record, i, move, words, by, stands, built);
    if (!m.ok) {
      return !("unproven" in m) || await marketingTalkHeldAlarm(
        tx as unknown as MarketingStore, i.client, got.record,
        `${m.why}; the order is held`, i.now)
        ? marketingOk({}) : marketingRefuse("store-failed",
          "nobody was told");
    }
    // two askings and still no word on it: the account manager is told
    if (move === "unclear" && marketingTalkUnclear(m.talk, by)
      && !await marketingTalkHeldAlarm(tx as unknown as MarketingStore,
        i.client, m.talk, `${by} did not say whether the change `
        + "stands; the order is held", i.now)) {
      return marketingRefuse("store-failed", "nobody was told");
    }
    if (m.talk.ruler === undefined || move === "unclear") {
      const w = await tx.replace(i.client, "consult", m.talk, got.version);
      return w.ok ? marketingOk({}) : marketingRefuse("store-failed",
        w.message);
    }
    // the seat that moved has nothing left on its own task
    const moved = move === "confirmed" && by === got.record.asker
      ? got.record.askerTask : got.record.consultTask;
    const bad = await marketingTalkFollow(inJob(tx, i.job), m.talk,
      got.version, { now: i.now, period, moved });
    return bad ?? marketingOk({});
  });
}
