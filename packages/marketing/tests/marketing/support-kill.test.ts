// A kill at any write leaves one row for one matter, and the warning that
// a client may be giving up is never lost.
import { describe, expect, it } from "vitest";
import {
  marketingMemoryStore, marketingAnswerSupport, marketingWatchAfter,
  type MarketingWatchAfter,
} from "../../src/marketing";
import { marketingAnswerAlarm } from
  "../../src/marketing/services/figures-learning";
import { AR, AT, C, SAFE, turn } from "./intake-watch-after-kit";
import { CLIENT } from "./services/m2a-kit";
import { killable } from "./support-kill";
import { silentSeat } from "./support-silent-kit";

const DAY = 86_400_000;
const WRITES = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

async function waiting() {
  const k = killable(marketingMemoryStore());
  const w = await k.store.create(C, "intake-chat", { client: C,
    order: "o1", service: "website", status: "open", scenario: null,
    floor: {}, brief: {}, ready: false, briefVersion: 0, study: null,
    startedAt: AT, uploads: [], benchmarks: [],
    safeRoad: { at: AT, reason: "a price", turn: 1, told: true },
    turns: [turn("client", "Are you there?"), turn("agent", SAFE)] });
  if (!w.ok) throw new Error(w.message);
  let day = 5, writes = 0, lost = true;
  const ruled: string[] = [];
  const ports: MarketingWatchAfter = {
    watch: async () => ({ ok: true, lost, reason: "",
      words: "They may be giving up." }),
    write: async (i) => {
      writes += 1;
      ruled.push(i.ruled);
      return { ar: AR, en: "Soon." };
    } };
  const run = async (n = 1) => {
    for (let i = 0; i < n; i += 1) {
      day += 1;
      await marketingWatchAfter({ store: k.store, now: () =>
        new Date(Date.parse(AT) + day * DAY).toISOString() }, ports)
        .catch(() => undefined);
    }
  };
  const open = async () => {
    const a = await k.store.list(C, "alarm");
    if (!a.ok) throw new Error("unread");
    return a.records.map((x) => x.record).filter((x) =>
      x.closedAt === undefined && x.answer === undefined);
  };
  const got = async () => {
    const c = await k.store.list(C, "intake-chat");
    if (!c.ok) throw new Error("unread");
    return c.records[0]!.record.turns.slice(2).map((x) => x.text);
  };
  const answer = async (words: string, reply?: object) => {
    const [a] = await open();
    return marketingAnswerAlarm(k.store, C, "talk-held", a!.subject,
      new Date(Date.parse(AT) + day * DAY).toISOString(),
      "account-manager", { kind: "action", words,
        ...reply && { reply: reply as never } });
  };
  return { ...k, run, open, got, answer, ruled,
    writes: () => writes, heard: () => { lost = false; } };
}

describe("the warning that a client may be giving up", () => {
  it.each(WRITES)("stands after a kill at write %i", async (n) => {
    const x = await waiting();
    x.at(n);
    await x.run(4);
    x.restore();
    await x.run(8);
    const open = await x.open();
    expect(open).toHaveLength(1);
    expect(open[0]!.figures).toContain("may be giving up");
    expect(await x.got()).toEqual([]);
  });

  it("words on it open one new round, and the answer goes", async () => {
    const x = await waiting();
    await x.run(6);
    const [row] = await x.open();
    for (const way of ["change", "own-reply", "no-answer-needed",
      "do-not-send"]) expect(row!.figures).toContain(way);
    await x.answer("Say we will call them today.");
    x.heard();
    await x.run(3);
    expect(x.writes()).toBe(3);
    expect(x.ruled.at(-1)).toContain("Say we will call them today.");
    expect(await x.got()).toEqual(["Soon."]);
    expect(await x.open()).toEqual([]);
  });

  it("an own reply goes as written and ends it", async () => {
    const x = await waiting();
    await x.run(6);
    await x.answer("We will call you.\nArabic: سنتصل بكم.",
      { do: "own-reply" });
    await x.run(3);
    expect(await x.got()).toEqual(["We will call you."]);
    expect(await x.open()).toEqual([]);
  });

  it.each(["no-answer-needed", "do-not-send"])("ends on %s", async (d) => {
    const x = await waiting();
    await x.run(6);
    await x.answer("They have left.", { do: d });
    x.heard();
    await x.run(5);
    expect(x.writes()).toBe(2);
    expect(await x.got()).toEqual([]);
    expect(await x.open()).toEqual([]);
  });
});

describe("a kill while a no or an own reply is recorded", () => {
  it.each([["do-not-send", "Send nothing."],
    ["own-reply", "It ships.\nArabic: يشحن."]])(
    "%s: one matter keeps one row", async (does, words) => {
      for (const n of [0, 1, 2, 3]) {
        const x = await silentSeat();
        const k = killable(x.r.ports.store);
        const env = { ...x.env, store: k.store };
        const tick = (m: number) => {
          x.at(m);
          return marketingAnswerSupport(env,
            async () => ({ ok: false, message: "down" }))
            .catch(() => undefined);
        };
        for (const m of [0, 10, 60]) await tick(m);
        const [row] = await x.open();
        k.at(n);
        await marketingAnswerAlarm(k.store, CLIENT, "talk-held",
          row!.record.subject, x.env.now(), "account-manager",
          { kind: "action", words, reply: { do: does } as never })
          .catch(() => undefined);
        k.restore();
        await tick(80);
        await tick(90);
        const open = (await x.open()).filter((r) => !r.record.answer);
        const said = (await x.open()).some((r) => r.record.answer);
        // the talk is never released before the answer is on its row
        if (!said) {
          const t = await x.r.ports.store.list(CLIENT, "consult",
            (c) => c.channel === "support");
          expect(t.ok && t.records[0]!.record.turns.filter((u) =>
            u.text === "another try was asked for"), `write ${n}`)
            .toEqual([]);
        }
        // the answer landed and ended it, or nothing did and it stands
        expect(open.length, `write ${n}`).toBe(said ? 0 : 1);
        const queued = await x.r.ports.store.list(CLIENT, "task",
          (t) => t.state === "queued"
            && (t.key ?? "").startsWith("alarm-"));
        if (said) expect(queued.ok && queued.records).toEqual([]);
      }
    });
});

describe("two passes at once", () => {
  it("open one round: one new draft for the words", async () => {
    const x = await waiting();
    await x.run(6);
    await x.answer("Say we will call them today.");
    x.heard();
    await Promise.all([x.run(), x.run()]);
    await x.run(3);
    expect(x.writes()).toBe(3);
    expect(await x.got()).toEqual(["Soon."]);
    expect(await x.open()).toEqual([]);
  });
});
