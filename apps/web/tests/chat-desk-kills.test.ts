// Under the review hold, a death at any write of the desk's record, or
// just before or after the reply is stored, leaves each message with one
// reply. Stand-in engine over the real desk.
import { memoryRecords } from "@payroll/marketing-worker-service";
import { describe, expect, it } from "vitest";
import { chatDesk, type DeskEngine, type DeskTurn }
  from "../src/server/chat-desk";
import { turnAnswers, turnSaying } from "../../../tools/lib/turn-stop.mjs";

/** Two messages; the process dies at write `at` of those counted. */
async function run(at: number) {
  const turns: (DeskTurn & { answers?: string })[] = [];
  let writes = 0, dead = false;
  const write = () => {
    writes += 1;
    if (writes === at) dead = true;
    if (dead) throw new Error("the process died");
  };
  const kept = memoryRecords();
  const records = { ...kept,
    change: (async (c: string, k: string, fn: never) => {
      write();
      return kept.change!(c, k, fn);
    }) as NonNullable<typeof kept.change> };
  const answer = async () => {
    const key = turnAnswers()!.join("+");
    write();
    if (!turns.some((t) => t.answers === key)) {
      const last = turns.filter((t) => t.from === "client").at(-1)!.text;
      turns.push({ from: "agent", text: `re ${last}`, answers: key });
    }
    write();
    return { ok: true };
  };
  const engine: DeskEngine = { turns: async () => [...turns],
    reply: async (_c, _s, text) => {
      write();
      turns.push({ from: "client", text, ids: turnSaying() });
      return answer();
    },
    resume: async () => answer(),
    start: async () => ({ ok: true }),
    upload: async () => ({ ok: true }),
    oneByOne: () => true,
    answered: async () => turns.flatMap((t) => t.answers ?? []),
    stored: async () => write() };
  let now = Date.UTC(2026, 11, 7, 9);
  const deskOf = (id: string) => chatDesk({ records, engine, id,
    now: () => now, judge: async () => ({ check: false, more: true }),
    team: async () => {} });
  let desk = deskOf("w1");
  const posted: string[] = [];
  const post = async (id: string, text: string) => {
    await desk.post("demo", "website", { id, text });
    posted.push(id);
    await desk.run("demo", "website");
  };
  const messages = [["m1", "one"], ["m2", "two"]] as const;
  for (let i = 0; i < 12; i += 1) {
    try {
      for (const [id, text] of messages) {
        if (!posted.includes(id)) await post(id, text);
      }
      now += 11 * 60_000;
      await desk.sweep();
    } catch { /* the death */ }
    // a new process takes over once the old one's lease has passed
    if (dead) { dead = false; desk = deskOf(`w${i + 2}`); }
  }
  return { writes, agent: turns.filter((t) => t.from === "agent")
    .map((t) => t.text) };
}

describe("a death at any write under the hold", () => {
  it("leaves one reply for each message", async () => {
    const { writes } = await run(0);
    expect(writes).toBeGreaterThan(8);
    for (let at = 1; at <= writes; at += 1) {
      const got = await run(at);
      expect(got.agent, `death at write ${at} of ${writes}`)
        .toEqual(["re one", "re two"]);
    }
  });
});
