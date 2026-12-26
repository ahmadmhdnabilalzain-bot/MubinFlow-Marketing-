// The manager's paid questions on one text have a declared ceiling: at it
// nothing more is asked, the text is held and never goes out, and the
// count stays with the text's talks over a restart.
import {
  marketingTalkLine, marketingTalkMemory, marketingTalkRetry,
} from "@payroll/engine/marketing";
import { MARKETING_ARABIC_RULER_ASKS } from "@payroll/contract";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";
// @ts-expect-error the tools' shelf has no types of its own
import { talkShelf } from "../../../tools/lib/talk-shelf.mjs";
import { marketingArabicApproved } from "../src/approve";
import { marketingArabicTextHash } from "../src/record";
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
  const run = (dies = Infinity, lines = LINES) => marketingArabicApproved(
    { subject: "t", lines }, {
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
    .filter((x) => x.text.startsWith("The manager is asked.")).length;

const PRINT = marketingArabicTextHash(LINES).slice(0, 16);
/** The first `n` numbers of this text's asks are taken. */
const used = (talks: ReturnType<typeof marketingTalkMemory>, n: number) => {
  for (let i = 0; i < n; i += 1) talks.claim!(`t:${PRINT}:${i}`);
};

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
      used(s.talks, MARKETING_ARABIC_RULER_ASKS);
      const got = await s.run();
      expect(s.count.ruler).toBe(0);
      expect(got.approved).toBe(false);
      expect(got.record.heldBecause).toContain("ceiling");
    });

  it("stop in the middle of a run, at the last one allowed", async () => {
    rounds.n = 3;
    const s = stubborn();
    used(s.talks, MARKETING_ARABIC_RULER_ASKS - 1);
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

  it("hold on the tools' file shelf, over forty runs", async () => {
    rounds.n = 3;
    const dir = mkdtempSync(join(tmpdir(), "cap-"));
    let asked = 0;
    for (let i = 0; i < 40; i += 1) {
      const s = stubborn(talkShelf(dir));
      await s.run().catch(() => {});
      asked += s.count.ruler;
    }
    expect(asked).toBeLessThanOrEqual(MARKETING_ARABIC_RULER_ASKS);
  }, 60_000);

  it("are counted afresh for a text that came in changed", async () => {
    rounds.n = 3;
    const s = stubborn();
    used(s.talks, MARKETING_ARABIC_RULER_ASKS);
    await s.run(Infinity, LINES.map((l) => ({ ...l, ar: `${l.ar} الآن` })));
    expect(s.count.ruler).toBeGreaterThan(0);
  });

  it("are one where one is left and three runs go at once", async () => {
    rounds.n = 3;
    const s = stubborn();
    used(s.talks, MARKETING_ARABIC_RULER_ASKS - 1);
    await Promise.allSettled([s.run(), s.run(), s.run()]);
    expect(s.count.ruler).toBe(1);
  });

  it("are allowed again when a person releases the held text",
    async () => {
      rounds.n = 3;
      const s = stubborn();
      used(s.talks, MARKETING_ARABIC_RULER_ASKS - 1);
      await s.run();
      await s.run();
      expect(s.count.ruler).toBe(1);
      const held = (await Promise.all(["t:editor", "t:second"].map((id) =>
        marketingTalkLine(s.talks, id)))).flat()
        .filter((t) => t.state !== "confirmed");
      for (const t of held) {
        await s.talks.put(marketingTalkRetry(t, "2026-12-26T09:00:00.000Z",
          { by: "account-manager", words: "Ask again." }));
      }
      await s.run();
      expect(s.count.ruler).toBeGreaterThan(1);
    });
});
