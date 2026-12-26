// The manager's paid questions on one text have a declared ceiling: at it
// nothing more is asked, the text is held and never goes out, and the
// count stays with the text's talks over a restart.
import {
  marketingTalkLine, marketingTalkMemory,
} from "@payroll/engine/marketing";
import { MARKETING_ARABIC_RULER_ASKS } from "@payroll/contract";
import { describe, expect, it, vi } from "vitest";
import { marketingArabicApproved } from "../src/approve";
import { CLEAN, failing, LINES, PASS, rewrite } from "./kit";

const rounds = vi.hoisted(() => ({ n: 3 }));
vi.mock("@payroll/contract", async (real) => {
  const c = await real<Record<string, unknown>>();
  return { ...c, get MARKETING_TALK_ROUNDS() { return rounds.n; } };
});

/** Both readers refuse, the writer repeats itself, the ruler rules each
 * time and takes turns at "stands". */
function stubborn(talks = marketingTalkMemory()) {
  const count = { ruler: 0 };
  const seat = (who: string, say: (task: string) => string) => ({
    seat: who === "editor" ? "arabic-editor" : who,
    model: who === "second" ? "opus-test" : "sonnet-test",
    ask: async (task: string) => task.startsWith("The ruling on the text")
      ? "CONFIRMED: yes\nSAID: I have it." : say(task) });
  const run = (dies = Infinity) => marketingArabicApproved(
    { subject: "t", lines: LINES }, {
      editor: seat("editor", () => failing("a")),
      second: seat("second", () => failing("a")),
      writer: seat("writer", () => rewrite("a", "سجّل الدخول إلى حسابك.")),
      ruler: seat("ruler", (task) => {
        if (count.ruler === dies) throw new Error("killed");
        count.ruler += 1;
        return JSON.stringify(
          task.includes("take your earlier decision back")
            ? { takeBack: false, words: "No." }
            : { stands: count.ruler % 2 === 0, words: "So." });
      }),
      talks, runTools: async () => CLEAN,
      now: () => "2026-12-25T09:00:00.000Z" } as never);
  return { run, count, talks };
}

const counted = async (talks: ReturnType<typeof marketingTalkMemory>) =>
  (await Promise.all(["t:editor", "t:second"].map((id) =>
    marketingTalkLine(talks, id)))).flat().flatMap((t) => t.turns!)
    .filter((x) => x.text === "The manager is asked.").length;

/** A talk of this text on which the manager was asked `n` times. */
const used = (n: number) => ({ id: "t:editor", client: "mubinflow-arabic",
  channel: "arabic-approve", asker: "arabic-editor", to: "copywriter",
  state: "open", question: "q", askedAt: "x", askerTask: "t",
  consultTask: "t", turns: Array.from({ length: n }, () => ({
    by: "creative-director", kind: "event",
    text: "The manager is asked.", at: "x" })) }) as never;

describe("the manager's paid questions on one text", () => {
  it.each([2, 3, 4])("never pass the ceiling at %i rounds", async (n) => {
    rounds.n = n;
    const s = stubborn();
    for (let i = 0; i < 4; i += 1) {
      expect((await s.run()).approved).toBe(false);
    }
    expect(s.count.ruler).toBeLessThanOrEqual(MARKETING_ARABIC_RULER_ASKS);
    // every question asked is on the text's saved talks
    expect(await counted(s.talks)).toBe(s.count.ruler);
  });

  it("are not asked past the ceiling, whatever was asked before",
    async () => {
      rounds.n = 3;
      const s = stubborn();
      await s.talks.put(used(MARKETING_ARABIC_RULER_ASKS));
      const got = await s.run();
      expect(s.count.ruler).toBe(0);
      expect(got.approved).toBe(false);
      expect(got.record.heldBecause).toContain("ceiling");
    });

  it("stop in the middle of a run, at the last one allowed", async () => {
    rounds.n = 3;
    const s = stubborn();
    await s.talks.put(used(MARKETING_ARABIC_RULER_ASKS - 1));
    const got = await s.run();
    expect(s.count.ruler).toBe(1);
    expect(got.approved).toBe(false);
    await s.run();
    expect(s.count.ruler).toBe(1);
  });

  it("keep their count when the run is killed", async () => {
    rounds.n = 3;
    const s = stubborn();
    await s.run(2).catch(() => {});
    for (let i = 0; i < 6; i += 1) await s.run().catch(() => {});
    expect(s.count.ruler).toBeLessThanOrEqual(MARKETING_ARABIC_RULER_ASKS);
  });
});
