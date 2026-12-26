// A message put aside is retried by its own road, with its own words and
// files, whatever was answered after it; it is done only when it is on
// the record and answered, and the client hears of the wait once.
import { memoryRecords } from "@payroll/marketing-worker-service";
import { describe, expect, it } from "vitest";
import { chatDesk, type DeskEngine, type DeskTurn }
  from "../src/server/chat-desk";
import { turnRetry, turnSaying } from "../../../tools/lib/turn-stop.mjs";

const START = Date.UTC(2026, 11, 7, 9);
const MIN = 60_000;

/** Fails before anything is recorded, while broken. */
function world() {
  const turns: DeskTurn[] = [];
  const calls: string[] = [], retries: string[] = [];
  const w = { broken: true };
  const no = { ok: false, code: "store-failed", message: "disk" };
  const take = (call: string, words: string, fails: boolean) => {
    calls.push(call);
    if (turnRetry()) retries.push(turnRetry()!);
    if (fails && w.broken) return no;
    turns.push({ from: "client", text: words, ids: turnSaying() },
      { from: "agent", text: `re ${words}` });
    return { ok: true };
  };
  const engine: DeskEngine = { turns: async () => [...turns],
    reply: async (_c, _s, text) => take(`reply:${text}`, text,
      !!turnSaying()?.includes("demo/website/m1")),
    upload: async (_c, _s, text, files) => take("upload",
      `${text} [the client uploaded ${files[0]!.name}: a logo]`, true),
    resume: async () => { calls.push("resume"); return { ok: true }; },
    start: async () => ({ ok: true }), oneByOne: () => true };
  let now = START;
  const desk = chatDesk({ records: memoryRecords(), engine, id: "w",
    now: () => now, judge: async () => ({ check: false, more: true }),
    team: async () => {} });
  const wait = async (times: number, ms: number) => {
    for (let i = 0; i < times; i += 1) {
      now += ms;
      await desk.sweep().catch(() => {});
    }
  };
  const post = async (id: string, extra: object) => {
    await desk.post("demo", "website", { id, text: "", ...extra });
    await desk.run("demo", "website").catch(() => {});
  };
  return { w, desk, turns, calls, retries, wait, post };
}

describe("a message put aside", () => {
  it.each([["an upload", { kind: "upload" as const,
    files: [{ name: "logo.png", ref: "f1" }] }, "upload"],
  ["typed words", { text: "one" }, "reply:one"]])(
    "%s goes by its own road, done once", async (_n, m1, call) => {
      const x = world();
      await x.post("m1", m1);
      await x.post("m2", { text: "two" });
      await x.wait(5, MIN);
      expect((await x.desk.view("demo", "website")).busy).toBe(true);
      x.w.broken = false;
      await x.wait(60, 30 * MIN);
      expect(x.calls.filter((c) => c === call)).toHaveLength(4);
      expect(x.calls).not.toContain("resume");
      const got = x.turns.filter((t) => t.from === "agent");
      expect(got).toHaveLength(2);
      expect(x.retries.at(-1)).toContain("re two");
      const view = await x.desk.view("demo", "website");
      expect(view.busy).toBe(false);
      expect(view.extras.filter((e) => e.code === "still-working"))
        .toEqual([]);
    });
});

describe("messages with words alike", () => {
  it.each([["a yes inside a later message", "yes",
    "yes please, and the Sunday hours?"],
  ["the same words twice", "ok", "ok"]])(
    "%s: each is on record once", async (_n, first, second) => {
      const y = world();
      await y.post("m1", { text: first });
      await y.wait(5, MIN);
      // the later one is answered while the first stands aside
      await y.post("m2", { text: second });
      y.w.broken = false;
      await y.wait(40, 30 * MIN);
      const said = y.turns.filter((t) => t.from === "client");
      expect(said.map((t) => t.ids)).toEqual(expect.arrayContaining([
        ["demo/website/m1"], ["demo/website/m2"]]));
      expect(said).toHaveLength(2);
      expect((await y.desk.view("demo", "website")).busy).toBe(false);
    });
});
