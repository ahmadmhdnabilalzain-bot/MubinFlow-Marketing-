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
  return { move, read, open };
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
  it("that does not stand is owed until the next change", async () => {
    const { move, read, open } = await goneUp();
    const ruler = (await read()).ruler!;
    await move("ruled", "Show the price.", ruler, false);
    await move("confirmed", "I will add it.", I.maker);
    await move("confirmed", "I have it.", I.reviewer);
    expect(marketingTalkDue(await read())).toBe(true);
    await move("made", "I changed nothing.");
    expect(marketingTalkDue(await read())).toBe(true);
    await move("passed", "The price reads well now.");
    expect(marketingTalkDue(await read())).toBe(false);
    expect(await open()).toEqual([]);
  });
});

describe("the council's ruling", () => {
  const RULED = "Keep the price line.";
  const council = (acts: (string | null)[], rulings = [true]) => {
    let objections = 0, n = 0, m = 0;
    const asked: string[] = [];
    const say: MarketingCouncilSay = async (id, _s, prompt, read) => {
      if (prompt.startsWith("Rule on")) {
        asked.push(id);
        if (!rulings[m++]) return null;
        return read({ ruling: RULED, stands: false });
      }
      if (prompt.startsWith("A seat objects")) {
        return read({ answer: "Not taken." });
      }
      if (prompt.startsWith("The ruling says")) {
        const a = acts[Math.min(n++, acts.length - 1)]!;
        return a === null ? null : read({ ruling: a });
      }
      return read({ confirm: (objections += 1) > 3, words: "Noted." });
    };
    return { asked, acts: () => n, run: () => marketingCouncilTalk(
      "C-0001-J001", "beta", "alpha", "The five stand.", say) };
  };
  const NEW = `${RULED} So the second of the five is redrawn.`;

  it("is asked of the director and met only by a new ruling", async () => {
    const c = council([NEW]);
    const out = await c.run();
    expect(c.asked).toEqual(["managing-director"]);
    expect(out.state).toBe("confirmed");
    expect(out.turns.at(-1)).toMatchObject({ by: "alpha", kind: "answer",
      text: NEW });
  });
  it.each(["I refuse.", "I change nothing.", RULED,
    `${RULED} The five stand.`])("takes \"%s\" for no act", async (a) => {
    const c = council([a]);
    const out = await c.run();
    expect(out.state).toBe("open");
    expect(c.acts()).toBe(2);
    expect(out.turns.filter((x) => x.by === "alpha")
      .map((x) => x.text)).not.toContain(a);
  });
  it("asks a lost act call once more", async () => {
    const c = council([null, NEW]);
    expect((await c.run()).state).toBe("confirmed");
    expect(c.acts()).toBe(2);
  });
  it("is held after two askings that bring no ruling", async () => {
    const c = council([NEW], [false, false, true]);
    expect((await c.run()).state).not.toBe("confirmed");
    expect(c.asked).toHaveLength(2);
  });
});
