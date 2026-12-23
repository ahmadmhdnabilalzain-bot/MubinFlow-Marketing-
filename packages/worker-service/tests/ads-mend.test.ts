// The ads order when an account changes, when only the client can lift
// a hold, and when a start comes too late.
import { describe, expect, it } from "vitest";
import { adWordsWhy, StartRefused } from "../src";
import { at, C, ORDER, own, rig, START, type Rig } from "./ads-kit";

const state = async (r: Rig) => (await r.records.get<{ plan: { id: string;
  totalAed: number; startDate: string; platforms: { adAccountId: string }[] };
  built: Record<string, unknown>; held: Record<string, string[]> }>(
  "ads-order", `${C}/${ORDER}`))!;
const link = (r: Rig) => { r.st.linked = [own("meta"), own("tiktok")]; };
async function toBuild(r: Rig) {
  await r.pay(); link(r);
  await r.tick(START);
  r.act({ kind: "approve-creative", creative: "cr-meta" });
  r.act({ kind: "approve-creative", creative: "cr-tiktok" });
  return r.tick(at(1));
}
const approve = async (r: Rig) => r.act({ kind: "approve-money",
  plan: (await state(r)).plan.id, at: at(3),
  totalAed: (await state(r)).plan.totalAed });

describe("an account changed before the launch", () => {
  it("makes a new plan and builds in the new account", async () => {
    const r = rig();
    await toBuild(r);
    const first = (await state(r)).plan.id;
    r.st.linked = [{ ...own("meta"), accountId: "meta-2" }, own("tiktok")];
    await r.tick(at(2));
    await r.tick(at(3));
    const s = await state(r);
    expect(s.plan.id).not.toBe(first);
    expect(s.plan.platforms[0]!.adAccountId).toBe("meta-2");
    expect(r.log.filter((l) => l === "build:meta")).toHaveLength(2);
    await approve(r);
    await r.tick(at(4));
    expect(r.log).toContain("start:meta");
  });
});

describe("a build the client can mend", () => {
  it("tells them once and puts it on the team's list", async () => {
    const r = rig();
    r.ports.writers.meta!.build = async (_c, _o, p) => {
      expect(p.startDate).toBe("2026-12-02");
      return { ok: false, why: "not in dirhams", mend: "currency" };
    };
    await toBuild(r);
    await r.tick(at(2));
    const said = (await r.msgs()).filter((m) => m.en.includes("dirhams"));
    expect(said).toHaveLength(1);
    expect(await r.records.list("ads-team-queue")).toMatchObject([{ value:
      { client: C, order: ORDER, platform: "meta", mend: "currency" } }]);
  });
});

describe("a start that comes too late", () => {
  it("is refused in words, and the client is not told it launched",
    async () => {
      const r = rig();
      r.ports.writers.meta!.start = async () => {
        throw new StartRefused("ended", "the last day has passed");
      };
      await toBuild(r);
      await approve(r);
      await r.tick(at(4));
      const said = (await r.msgs()).map((m) => m.en).join(" ");
      expect(said).toContain("we did not start it");
      expect(said).not.toContain("have started within");
      expect((await state(r)).held["meta"]).toEqual(
        ["the last day has passed"]);
    });
});

describe("the client's own change to the words", () => {
  const edit = (en: string) => ({ kind: "edit" as const, creative:
    "cr-meta", en, ar: "خبز طازج كل يوم", at: at(1) });
  const meta = async (r: Rig) => (await r.records.get<{ creatives:
    Record<string, { status: string; creative: { text: { en: string } } }>
  }>("ads-order", `${C}/${ORDER}`))!.creatives["cr-meta"]!;

  it("replaces the words and asks for their approval again", async () => {
    const r = rig();
    await r.pay(); link(r); await r.tick(START);
    r.act({ kind: "approve-creative", creative: "cr-meta" });
    r.act(edit("Warm bread all day"));
    await r.tick(at(2));
    expect(await meta(r)).toMatchObject({ status: "shown",
      creative: { text: { en: "Warm bread all day" } } });
    expect(r.log.filter((l) => l.startsWith("build"))).toEqual([]);
  });
  it("is not taken once the campaign is made", async () => {
    const r = rig();
    await toBuild(r);
    r.act({ ...edit("Warm bread all day"), at: at(3) });
    await r.tick(at(4));
    expect((await meta(r)).creative.text.en).toBe("Fresh bread");
  });
  it("passes the same checks as ours", () => {
    const w = { en: "The best bread", ar: "خبز طازج" };
    expect(adWordsWhy(w)).toContain("claim");
    expect(adWordsWhy({ ...w, en: "Fresh bread" }, ["bread"]))
      .toContain("never");
    expect(adWordsWhy({ en: "Fresh", ar: "خبز", search: { keywords: ["a"],
      headlines: ["one"], descriptions: ["x", "y"] } }))
      .toContain("headlines");
  });
});
