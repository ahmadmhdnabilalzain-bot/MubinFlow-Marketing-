// A read that failed is never an answer about a talk: the gate or the
// step holds, says what could not be read, and writes nothing.
import { marketingTalkJudged, marketingTalkOpen }
  from "@payroll/engine/marketing";
import { describe, expect, it } from "vitest";
import {
  marketingIntakeAsked, marketingIntakeJudged, marketingStoreTalks,
  marketingAttemptOwes, marketingAttemptVerdict,
  marketingAttemptAnswered,
} from "../../../src/marketing/services/talks-n";
import { marketingKeyedId }
  from "../../../src/marketing/services/common";
import { CLIENT, m2aRig } from "./m2a-kit";
import { TIMES, unreadable } from "./unread-kit";

const AT = "2026-12-06T09:00:00.000Z";
const ORDER = "order-1";
const SEAT = "generation-specialist";

async function intake() {
  const r = await m2aRig();
  const c = { client: CLIENT, order: ORDER, at: AT, work: {} };
  const first = await marketingIntakeJudged(r.ports.store, { draft: "{}", ...c,
    enough: false, gaps: ["No photos of the shop"], words: "Photos." });
  expect(first.held).not.toBeNull();
  return { r, c };
}

describe.each(TIMES)("the intake talk unread %s", (_n, times) => {
  const good = { enough: true, gaps: [], words: "All is there." };
  it("keeps the gate shut", async () => {
    const { r, c } = await intake();
    const s = unreadable(r.ports.store, "consult", times, "refused", "get");
    const j = await marketingIntakeJudged(s, { draft: "{}", ...c, ...good });
    expect(j.enough).toBe(false);
    expect(j.held).toContain("could not be read");
  });
  it("is not 'no talk' before the reviewer reads", async () => {
    const { r, c } = await intake();
    const s = unreadable(r.ports.store, "consult", times);
    const a = await marketingIntakeAsked(s, { ...c, words: "Added." });
    expect(a).toHaveProperty("unread");
  });
});

async function ruled() {
  const r = await m2aRig();
  const open = marketingTalkOpen({ id: "t-gate", client: CLIENT,
    channel: "reader-panel", opener: "quality-reviewer", to: "copywriter",
    question: "The line is wrong." }, AT);
  await r.ports.store.create(CLIENT, "consult", open);
  return r;
}

describe.each(TIMES)("a release gate's talk unread %s", (_n, times) => {
  it("is not taken for none, and nothing is judged", async () => {
    const r = await ruled();
    const s = unreadable(r.ports.store, "consult", times);
    const shelf = marketingStoreTalks(s, CLIENT);
    await expect(marketingTalkJudged(shelf, { id: "t-gate",
      client: CLIENT, channel: "reader-panel", opener: "quality-reviewer",
      answerer: "copywriter", open: null, at: AT, words: "Fine." }))
      .rejects.toThrow("could not be read");
  });
});

it("a good read of the gate's talk gives the talk", async () => {
  const r = await ruled();
  const got = await marketingStoreTalks(r.ports.store, CLIENT).get("t-gate");
  expect(got?.id).toBe("t-gate");
  expect(await marketingStoreTalks(r.ports.store, CLIENT).get("none"))
    .toBeUndefined();
});

it("an ok read with nothing in it is unreadable too", async () => {
  const r = await ruled();
  const s = unreadable(r.ports.store, "consult", 1, "ok-null");
  await expect(Promise.resolve(marketingStoreTalks(s, CLIENT).get("t-gate")))
    .rejects.toThrow("could not be read");
});

const PIECE = { piece: "p1", asset: "a1" };
async function owing() {
  const r = await m2aRig();
  const id = marketingKeyedId("talk", CLIENT, "attempt", PIECE.piece,
    PIECE.asset);
  await r.ports.store.create(CLIENT, "consult", marketingTalkOpen({ id,
    client: CLIENT, channel: "attempt-judge", opener: "quality-reviewer",
    to: SEAT, question: "The hand is wrong." }, AT));
  const env = (store: unknown) => ({ ports: { ...r.ports, store },
    run: { client: CLIENT, agent: SEAT, task: { id: "x",
      period: "2026-12-01-31d" } } }) as never;
  const kept = async () => {
    const g = await r.ports.store.get(CLIENT, "consult", id);
    return g.ok ? g.record : null;
  };
  return { r, env, kept };
}
const attempt = { ...PIECE, attempt: 1, at: AT, by: SEAT } as never;

it("a good read says the words are owed", async () => {
  const { r, env } = await owing();
  expect(await marketingAttemptOwes(env(r.ports.store), PIECE))
    .toContain("words");
});

describe.each(TIMES)("the attempt's talk unread %s", (_n, times) => {
  const broken = (r: { ports: { store: unknown } }) =>
    unreadable(r.ports.store, "consult", times);
  it("holds the paid attempt", async () => {
    const { r, env } = await owing();
    expect(await marketingAttemptOwes(env(broken(r)), PIECE))
      .toContain("could not be read");
  });
  it("writes no new talk over the old on a verdict", async () => {
    const { r, env, kept } = await owing();
    const before = await kept();
    await expect(marketingAttemptVerdict(env(broken(r)), attempt,
      { cause: "output-fault", said: "Still wrong." }))
      .rejects.toThrow("could not be read");
    expect(await kept()).toEqual(before);
  });
  it("leaves the talk open on the maker's answer", async () => {
    const { r, env, kept } = await owing();
    const before = await kept();
    await marketingAttemptAnswered(env(broken(r)), attempt, "Mended.",
      []);
    expect(await kept()).toEqual(before);
  });
});
