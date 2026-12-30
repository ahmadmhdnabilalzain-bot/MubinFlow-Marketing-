// The held row of a round: go on buys exactly one more round for each
// answer, stop keeps it held, settled closes it and buys nothing, and a
// plain note is not taken.
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { marketingAnswerAlarm } from "@payroll/marketing/marketing";
import { changeWorld, CHANGE_CLIENT } from "./change-kit";
import { stand } from "./change-stand";

type Reply = { words: string; goOn?: true; settled?: true;
  reply?: { do: "stop" } };

/** A round refused at every make, held under its one row. */
async function held() {
  const s = stand();
  const w = await changeWorld(s.makers, s.flow);
  s.say.judge = "refuse";
  await w.ask("Make the headline larger.");
  await w.tick();
  const answer = async (reply: Reply) => {
    const l = await w.s.list(CHANGE_CLIENT, "alarm", (a) => !a.closedAt
      && a.subject.includes("build-review/1"));
    if (!l.ok || l.records.length !== 1) throw new Error("no one alarm");
    return marketingAnswerAlarm(w.s, CHANGE_CLIENT, "talk-held",
      l.records[0]!.record.subject, w.h.time.iso(), "account-manager",
      { kind: "action", ...reply });
  };
  const run = async (ticks = 6) => {
    for (let i = 0; i < ticks; i += 1) await w.tick();
  };
  const counts = () => [s.n.made.length, s.n.judged];
  const rows = () => w.held().map((r) => r.matter);
  return { s, w, answer, run, counts, rows };
}
const GO = { words: "Go on.", goOn: true as const };

describe("a round held after every make", () => {
  it("go on: one more round for each answer, the row kept", async () => {
    const t = await held();
    const [made] = t.counts();
    for (const n of [1, 2]) {
      expect((await t.answer(GO)).ok).toBe(true);
      await t.run();
      expect(t.counts()[0]).toBe(made! + n);
      expect(t.rows()).toEqual(["build-review/1"]);
    }
    t.s.say.judge = "pass";
    await t.answer(GO);
    await t.run();
    expect((await t.w.rounds())[0]!.done).toBe(true);
    expect(t.counts()[0]).toBe(made! + 3);
    expect(t.rows()).toEqual([]);
  }, 120_000);

  it.each([
    ["stop", { words: "Stop.", reply: { do: "stop" as const } }],
    ["plain words", { words: "I will look at it tomorrow." }],
  ] as const)("%s buys nothing and keeps the row", async (_n, reply) => {
    const t = await held();
    const bought = t.counts();
    await t.answer(reply);
    await t.run();
    expect(t.counts()).toEqual(bought);
    expect((await t.w.rounds())[0]!.done).toBe(false);
    expect(t.rows()).toEqual(["build-review/1"]);
  }, 120_000);

  it("settled closes it, buys nothing, the site is as it was", async () => {
    const t = await held();
    const bought = t.counts();
    const page = path.join(path.dirname(t.w.file), "site", "index.html");
    expect((await t.answer({ words: "Agreed by phone.",
      settled: true })).ok).toBe(true);
    await t.run();
    expect(t.counts()).toEqual(bought);
    expect((await t.w.rounds())[0]!.done).toBe(true);
    expect(t.rows()).toEqual([]);
    expect(fs.readFileSync(page, "utf8")).toContain("Fresh bread.");
    expect(t.w.order().records.filter((r: { artifact: string }) =>
      r.artifact === "website-build")).toHaveLength(1);
    const said = await t.w.h.db.query("select value from host_kv where "
      + "area = 'svc/client-message' and key like '%/settled/%'");
    expect(said.rows).toHaveLength(1);
    expect(String(said.rows[0]!.value)).toContain("stays as it was");
    expect(String(said.rows[0]!.value)).not.toContain("by phone");
  }, 120_000);
});

type Store = Record<string, (...a: never[]) => Promise<unknown>>;

describe("go on, once an answer", () => {
  it("is one round wherever a store write dies", async () => {
    const seen: string[] = [];
    for (let die = 1; die <= 6; die += 1) {
      const t = await held();
      const [made] = t.counts();
      await t.answer(GO);
      const store = t.w.h.ports.store as never as Store;
      const real = { ...store };
      let n = 0, dead = false;
      for (const k of ["create", "replace", "transaction"]) {
        store[k] = async (...a) => {
          if ((n += 1) === die) dead = true;
          if (dead) throw new Error("died");
          return real[k]!(...a);
        };
      }
      await t.w.tick().catch(() => undefined);
      Object.assign(store, real);
      await t.run(8);
      seen.push(`${die}:${t.counts()[0]! - made!}`);
    }
    expect(seen).toEqual(["1:1", "2:1", "3:1", "4:1", "5:1", "6:1"]);
  }, 300_000);

  it("after a stop, takes it up again for one round", async () => {
    const t = await held();
    const [made] = t.counts();
    await t.answer({ words: "Stop.", reply: { do: "stop" } });
    await t.run();
    expect((await t.answer(GO)).ok).toBe(true);
    await t.run();
    expect(t.counts()[0]).toBe(made! + 1);
  }, 120_000);
});
