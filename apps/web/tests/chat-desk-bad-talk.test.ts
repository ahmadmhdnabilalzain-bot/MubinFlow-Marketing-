// One talk that throws stops nobody else: the others are answered, the
// team is told of it once, and the desk is not called stopped.
import { memoryRecords } from "@payroll/marketing-worker-service";
import { describe, expect, it } from "vitest";
import { chatDesk, type DeskEngine, type DeskTurn }
  from "../src/server/chat-desk";
import { turnSaying } from "../../../tools/lib/turn-stop.mjs";

const START = Date.UTC(2026, 11, 7, 9);

function world() {
  const turns = new Map<string, DeskTurn[]>();
  const of = (c: string) => turns.get(c) ?? turns.set(c, []).get(c)!;
  const told: string[] = [];
  const w = { bad: true };
  const engine: DeskEngine = {
    turns: async (c) => {
      if (w.bad && c === "bad") throw new Error("its record is broken");
      return [...of(c)];
    },
    reply: async (c, _s, text) => {
      of(c).push({ from: "client", text, ids: turnSaying() },
        { from: "agent", text: `re ${text}` });
      return { ok: true };
    },
    resume: async () => ({ ok: true }),
    start: async () => ({ ok: true }),
    upload: async () => ({ ok: true }),
    oneByOne: () => true, answered: async () => [],
    stored: async () => {} };
  let now = START;
  const desk = chatDesk({ records: memoryRecords(), engine, id: "w",
    now: () => now, judge: async () => ({ check: false, more: true }),
    team: async (c) => { told.push(c); } });
  const sweep = async () => {
    now += 5_000;
    await desk.sweep();
  };
  return { desk, told, of, sweep, w };
}

describe("one talk that throws", () => {
  it("leaves the others answered and tells the team once", async () => {
    const x = world();
    for (const c of ["a", "bad", "b"]) {
      await x.desk.post(c, "website", { id: "m1", text: `hello ${c}` });
    }
    for (let s = 0; s < 12; s++) await x.sweep();
    expect(x.of("a").map((t) => t.text)).toContain("re hello a");
    expect(x.of("b").map((t) => t.text)).toContain("re hello b");
    expect(x.told).toEqual(["bad"]);
  });
});
