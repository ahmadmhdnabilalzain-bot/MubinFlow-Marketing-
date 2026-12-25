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
    await move("made", "The price is on the page.");
    const t = await read();
    expect(marketingTalkDue(t)).toBe(false);
    expect(await open()).toEqual([]);
    expect(t.turns.at(-1)).toMatchObject({ kind: "answer", by: I.maker,
      text: "The price is on the page." });
  });
});

describe("the council's ruling", () => {
  it("that does not stand has the chair say what it changes", async () => {
    let objections = 0;
    const say: MarketingCouncilSay = async (_id, _s, prompt, read) =>
      read(prompt.startsWith("Rule on")
        ? { ruling: "Keep the price line.", stands: false }
        : prompt.startsWith("A seat objects") ? { answer: "Not taken." }
          : prompt.startsWith("The ruling says")
            ? { did: "I keep the price line." }
            : { confirm: (objections += 1) > 3, words: "Noted." });
    const out = await marketingCouncilTalk("C-0001-J001", "beta", "alpha",
      "The five stand.", say);
    expect(out.state).toBe("confirmed");
    expect(out.turns.at(-1)).toMatchObject({ kind: "answer",
      text: "I keep the price line." });
  });
});
