// While the review hold stands, a waiting message is not combined with
// another: each has its own turn, oldest first. What the record already
// answers is not asked again after a death before the mark.
import { memoryRecords } from "@payroll/marketing-worker-service";
import { describe, expect, it } from "vitest";
import { chatDesk, type DeskEngine, type DeskTurn }
  from "../src/server/chat-desk";
import { turnSaying } from "../../../tools/lib/turn-stop.mjs";

const START = Date.UTC(2026, 11, 7, 9);

function world(held: boolean) {
  const turns: DeskTurn[] = [];
  const asked: string[] = [];
  const answered: string[] = [];
  const w = { dieAtMark: false };
  const engine: DeskEngine = { turns: async () => [...turns],
    reply: async (_c, _s, text) => {
      asked.push(text);
      turns.push({ from: "client", text, ids: turnSaying() },
        { from: "agent", text: `re ${text}` });
      return { ok: true };
    },
    resume: async () => ({ ok: true }),
    start: async () => ({ ok: true }),
    upload: async () => ({ ok: true }),
    oneByOne: () => held,
    answered: async () => [...answered],
    stored: async (_c, _s, ids) => {
      answered.push(...ids);
      if (w.dieAtMark) {
        w.dieAtMark = false;
        throw new Error("the process died");
      }
    } };
  let now = START;
  const desk = chatDesk({ records: memoryRecords(), engine, id: "w",
    now: () => now, judge: async () => ({ check: false, more: true }),
    team: async () => {} });
  const post = (id: string, text: string) =>
    desk.post("demo", "website", { id, text });
  const run = () => desk.run("demo", "website").catch(() => {});
  const wait = async () => {
    now += 60 * 60_000;
    await desk.sweep().catch(() => {});
  };
  return { w, asked, turns, post, run, wait };
}

describe("waiting messages", () => {
  it("under the hold: one turn each, oldest first", async () => {
    const x = world(true);
    await x.post("m1", "one");
    await x.post("m2", "two");
    await x.run();
    expect(x.asked).toEqual(["one", "two"]);
  });

  it("with the hold lifted: one turn for both", async () => {
    const x = world(false);
    await x.post("m1", "one");
    await x.post("m2", "two");
    await x.run();
    expect(x.asked).toEqual(["one two"]);
  });

  it("a death between stored and marked: one reply", async () => {
    const x = world(true);
    x.w.dieAtMark = true;
    await x.post("m1", "one");
    await x.run();
    await x.wait();
    await x.wait();
    expect(x.asked).toEqual(["one"]);
    expect(x.turns.filter((t) => t.from === "agent")).toHaveLength(1);
  });
});

describe("a message that keeps failing", () => {
  it.each(["agent-refused", "store-failed"])(
    "goes aside and holds back none (%s)", async (code) => {
      const turns: DeskTurn[] = [];
      const asked: string[] = [];
      const team: string[] = [];
      let broken = true;
      const answer = async (text: string) => {
        asked.push(text);
        if (text === "one" && broken) {
          return { ok: false, code, message: "boom" };
        }
        turns.push({ from: "agent", text: `re ${text}` });
        return { ok: true };
      };
      const engine: DeskEngine = { turns: async () => [...turns],
        reply: async (_c, _s, text) => {
          turns.push({ from: "client", text, ids: turnSaying() });
          return answer(text);
        },
        resume: async (_c, _s, _p, _b, _w, words) => answer(words!),
        start: async () => ({ ok: true }),
        upload: async () => ({ ok: true }),
        oneByOne: () => true };
      let now = START;
      const desk = chatDesk({ records: memoryRecords(), engine, id: "w",
        now: () => now, judge: async () => ({ check: false, more: true }),
        team: async (_c, _s, why) => { team.push(why); } });
      const wait = async (times: number, ms: number) => {
        for (let i = 0; i < times; i += 1) {
          now += ms;
          await desk.sweep().catch(() => {});
        }
      };
      for (const [id, text] of [["m1", "one"], ["m2", "two"]] as const) {
        await desk.post("demo", "website", { id, text });
        await desk.run("demo", "website").catch(() => {});
      }
      await wait(5, 60_000);
      expect(asked.filter((t) => t === "one")).toHaveLength(3);
      expect(asked.filter((t) => t === "two")).toHaveLength(1);
      expect(team).toHaveLength(1);
      // its own clock: 10 min, 1 h, 6 h, then every 6 h
      await wait(60, 30 * 60_000);
      const tries = asked.filter((t) => t === "one").length;
      expect(tries).toBeGreaterThan(6);
      expect(tries).toBeLessThan(12);
      expect(team).toHaveLength(1);
      broken = false;
      await wait(13, 30 * 60_000);
      expect(turns.filter((t) => t.text === "re one")).toHaveLength(1);
      expect((await desk.view("demo", "website")).busy).toBe(false);
    });
});
