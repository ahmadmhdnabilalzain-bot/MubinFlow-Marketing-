// Every row a waiting hand-over files can be answered; a fault is told
// when two passes in a row fail, and its row closes when a pass works.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  marketingMemoryStore, marketingWatchAfter, type MarketingWatchAfter,
} from "../../src/marketing";
import { marketingAnswerAlarm } from
  "../../src/marketing/services/figures-learning";
import { AR, AT, C, SAFE, turn } from "./intake-watch-after-kit";

const DAY = 86_400_000;

async function waiting() {
  const store = marketingMemoryStore();
  const w = await store.create(C, "intake-chat", { client: C, order: "o1",
    service: "website", status: "open", scenario: null, floor: {},
    brief: {}, ready: false, briefVersion: 0, study: null, startedAt: AT,
    uploads: [], benchmarks: [],
    safeRoad: { at: AT, reason: "a price", turn: 1, told: true },
    turns: [turn("client", "Are you there?"), turn("agent", SAFE)] });
  if (!w.ok) throw new Error(w.message);
  let day = 5;
  const say = { down: true, long: false };
  const ports: MarketingWatchAfter = {
    watch: async () => ({ ok: true, lost: false, reason: "",
      words: "This may be sent." }),
    write: async () => {
      if (say.down) throw new Error("the writer is down");
      return { ar: AR, en: say.long ? "A".repeat(100_001) : "Soon." };
    } };
  const now = () => new Date(Date.parse(AT) + day * DAY).toISOString();
  const run = () => {
    day += 1;
    return marketingWatchAfter({ store, now }, ports);
  };
  const rows = async () => {
    const a = await store.list(C, "alarm");
    if (!a.ok) throw new Error("unread");
    return a.records.map((x) => x.record);
  };
  const faults = async () => (await rows()).filter((a) =>
    a.subject.includes("fault") && a.closedAt === undefined);
  const answerAll = async () => {
    for (const a of await rows()) {
      if (a.closedAt !== undefined || a.answer !== undefined) continue;
      expect(await marketingAnswerAlarm(store, C, a.kind, a.subject, now(),
        "account-manager", { kind: "action",
          words: "We are looking at it." })).toEqual({ ok: true });
    }
  };
  /** What the client was sent after the hand-over. */
  const got = async () => {
    const c = await store.list(C, "intake-chat");
    if (!c.ok) throw new Error("unread");
    return c.records[0]!.record.turns.slice(2).map((x) => x.text);
  };
  const open = async () => (await rows()).filter((a) =>
    a.closedAt === undefined && a.answer === undefined);
  const answer = async (words: string, reply?: { do: "do-not-send" }) => {
    const [a] = await open();
    expect(await marketingAnswerAlarm(store, C, a!.kind, a!.subject, now(),
      "account-manager", { kind: "action", words,
        ...reply && { reply } })).toEqual({ ok: true });
  };
  return { run, rows, faults, answerAll, say, got, open, answer };
}

describe("the rows of a waiting hand-over", () => {
  it("tells a fault on the second failed pass, and closes it", async () => {
    const x = await waiting();
    await x.run();
    expect(await x.faults()).toEqual([]);
    await x.run();
    expect(await x.faults()).toHaveLength(1);
    x.say.down = false;
    await x.run();
    expect(await x.faults()).toEqual([]);
  });

  it("can each be answered", async () => {
    const x = await waiting();
    await x.run();
    await x.run();
    await x.answerAll();
    x.say.down = false;
    x.say.long = true;
    await x.run();
    expect((await x.rows()).length).toBe(3);
    await x.answerAll();
  });
});

const SRC = join(__dirname, "../../src/marketing/services");

describe("a row filed for no talk", () => {
  it("names the shelf that takes its answer", () => {
    const bare = readdirSync(SRC).filter((f) => f.endsWith(".ts")
      && !f.startsWith("talks")).flatMap((f) =>
      readFileSync(join(SRC, f), "utf8")
        .split(/marketingHeldAlarm\(/).slice(1)
        .filter((c) => !/"(ads|search|run|client-words|chat)"/
          .test(c.split(";")[0]!))
        .map(() => f));
    expect(bare).toEqual([]);
  });
});

describe("an answer on a late line's row", () => {
  it("that declares nothing is noted: the row stays, the line goes",
    async () => {
      const x = await waiting();
      await x.run();
      await x.answer("We are looking at it.");
      const [row] = await x.open();
      expect(row!.noted?.map((n) => n.words))
        .toEqual(["We are looking at it."]);
      expect(await x.got()).toEqual([]);
      x.say.down = false;
      await x.run();
      expect(await x.got()).toEqual(["Soon."]);
      expect(await x.open()).toEqual([]);
    });

  it("declared do-not-send ends it: nothing is sent or written",
    async () => {
      const x = await waiting();
      await x.run();
      await x.answer("The client asked us to stop.", { do: "do-not-send" });
      x.say.down = false;
      await x.run();
      await x.run();
      expect(await x.got()).toEqual([]);
      expect(await x.open()).toEqual([]);
    });
});
