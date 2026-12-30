// The build check's and the council's rulings say whether the work
// stands; "does not stand" is owed until the maker has acted.
import { describe, expect, it } from "vitest";
import { marketingTalkDue } from "@payroll/engine/marketing";
import { marketingBuildTalk, marketingBuildTalkId,
  type MarketingBuildMove } from
  "../../../src/marketing/services/talks-s";
import { marketingCouncilTalk, type MarketingCouncilSay } from
  "../../../src/marketing/services/talks-c";
import { marketingMemoryStore } from "../../../src/marketing/memory/store";

const C = "mubinflow-ae-site";
const I = { client: C, job: "C-0001-J001", round: 1,
  maker: "web-developer", reviewer: "quality-reviewer",
  now: "2026-12-25T09:00:00.000Z" };

async function goneUp() {
  const store = marketingMemoryStore();
  const job = await store.create(C, "job", { client: C, number: I.job,
    n: 1, kind: "website", title: "Site", order: "o1", openedAt: I.now,
    openedBy: { kind: "agent", id: "account-manager" } } as never);
  if (!job.ok) throw new Error(job.message);
  const move = (m: MarketingBuildMove, words: string, by?: string,
    stands?: boolean) => marketingBuildTalk(store, I, m, words, by, stands);
  const read = async () => {
    const got = await store.get(C, "consult",
      marketingBuildTalkId(C, I.job, I.round));
    if (!got.ok) throw new Error(got.message);
    return got.record;
  };
  // the build judged before any ruling
  const seen = await store.create(C, "job-history", { client: C,
    jobNumber: I.job, seq: 1, at: I.now, kind: "adjustment",
    by: { kind: "agent", id: I.reviewer }, ref: `build ${"1".repeat(64)}`,
    what: "Judged." });
  if (!seen.ok) throw new Error(seen.message);
  /** The reviewer's pass of a build whose content is new. */
  const passNew = (words: string) => marketingBuildTalk(store,
    { ...I, handed: "2".repeat(64) }, "passed", words);
  await move("asked", "The price is missing.");
  for (const n of [1, 2, 3]) {
    await move("made", `Change ${n}.`);
    const r = await move("asked", `Still missing ${n}.`);
    expect(r).toMatchObject({ ok: true });
  }
  const open = async () => {
    const l = await store.list(C, "task", (x) => x.agent === I.maker
      && x.state === "queued");
    return l.ok ? l.records.map((r) => r.record.todo ?? "") : [l.message];
  };
  return { move, read, open, passNew };
}

describe("the build check's ruling", () => {
  it("is refused without stands", async () => {
    const { move, read } = await goneUp();
    const ruler = (await read()).ruler!;
    const r = await move("ruled", "Show the price.", ruler);
    expect(r).toMatchObject({ ok: false });
    expect((await read()).turns.some((t) => t.kind === "ruling"))
      .toBe(false);
  });
  it("that does not stand is owed until a change is handed in and passed",
    async () => {
      const { move, read, open, passNew } = await goneUp();
      const ruler = (await read()).ruler!;
      await move("ruled", "Show the price.", ruler, false);
      await move("confirmed", "I will add it.", I.maker);
      await move("confirmed", "I have it.", I.reviewer);
      // the reviewer's pass alone, with nothing handed in, is no act
      await move("passed", "It reads well.");
      expect(marketingTalkDue(await read())).toBe(true);
      await move("made", "I added the price under the headline.");
      expect(marketingTalkDue(await read())).toBe(true);
      await passNew("The price reads well now.");
      expect(marketingTalkDue(await read())).toBe(false);
      expect(await open()).toEqual([]);
    });
});

describe("the council's ruling", () => {
  const RULED = "Keep the price line.";
  const council = (rulings = [true], stands = false) => {
    let objections = 0, m = 0;
    const asked: string[] = [], other: string[] = [];
    const prompts: string[] = [];
    const say: MarketingCouncilSay = async (id, _s, prompt, read) => {
      if (prompt.startsWith("Rule on")) {
        asked.push(id);
        prompts.push(prompt);
        if (!rulings[m++]) return null;
        return read({ ruling: RULED, stands });
      }
      if (prompt.startsWith("A seat objects")) {
        return read({ answer: "Not taken." });
      }
      if (!prompt.startsWith("Confirm")) other.push(prompt);
      return read({ confirm: (objections += 1) > 3, words: "Noted." });
    };
    return { asked, other, prompts, run: (none = false) =>
      marketingCouncilTalk(
      "C-0001-J001", "beta", "alpha", "The five stand.", say,
      none ? undefined
        : { brief: "THE BRIEF", client: "THE WORDS", work: "THE SIX" }) };
  };

  it("is asked of the director and, standing, ends the talk", async () => {
    const c = council([true], true);
    expect((await c.run()).state).toBe("confirmed");
    expect(c.asked).toEqual(["managing-director"]);
  });
  it("shows the director the whole case, or asks nothing", async () => {
    const c = council([true], true);
    await c.run();
    for (const part of ["THE BRIEF", "THE WORDS", "THE SIX",
      "The five stand."]) expect(c.prompts[0]).toContain(part);
    const without = council([true], true);
    expect((await without.run(true)).state).not.toBe("confirmed");
    expect(without.asked).toEqual([]);
  });
  // the picks are not remade in the talk, so no words of the chair act
  it("that does not stand holds, and no replacement is asked", async () => {
    const c = council();
    expect((await c.run()).state).toBe("open");
    expect(c.other).toEqual([]);
  });
  it("is held after two askings that bring no ruling", async () => {
    const c = council([false, false, true]);
    expect((await c.run()).state).not.toBe("confirmed");
    expect(c.asked).toHaveLength(2);
  });
});
