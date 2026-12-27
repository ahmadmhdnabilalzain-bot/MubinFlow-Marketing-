// The ads order when an account changes, when only the client can lift
// a hold, and when a start comes too late.
import { describe, expect, it } from "vitest";
import { adWordsWhy, StartRefused } from "../src";
import { adsRunJobs } from "../src/ads-run";
import { finishItem, listQueue } from "../../host-prod/src/team-queue";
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
    expect(await r.records.list("senior-queue")).toMatchObject([{ value:
      { client: C, order: ORDER, kind: "ads-held", status: "open" } }]);
  });
});

describe("done on a held build", () => {
  const held = async () => {
    const r = rig();
    let ok = false;
    const build = r.ports.writers.meta!.build;
    r.ports.writers.meta!.build = async (...x) => (ok ? build(...x)
      : { ok: false, why: "not in dirhams", mend: "currency" });
    await toBuild(r);
    const rows = async () => (await listQueue(r.records as never))
      .filter((i) => i.kind === "ads-held" && i.state === "open");
    const [item] = await rows();
    await finishItem(r.records as never, item!.id,
      { id: "u1", name: "u1", owner: false }, "Seen to.", at(2));
    expect(await rows()).toEqual([]);
    return { r, rows, mend: () => { ok = true; } };
  };

  it("looks again: a hold that still stands comes back", async () => {
    const h = await held();
    await h.r.tick(at(3));
    expect((await h.rows()).map((i) => i.why ?? i.id)).toHaveLength(1);
  });

  it("looks again: a mended hold goes on, once, and stays gone",
    async () => {
      const h = await held();
      h.mend();
      await h.r.tick(at(3));
      await h.r.tick(at(27));
      expect(h.r.log.filter((l) => l === "build:meta")).toHaveLength(1);
      expect(await h.rows()).toEqual([]);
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
    expect(adWordsWhy(w, [], ["en", "ar"])).toContain("claim");
    expect(adWordsWhy({ ...w, en: "Fresh bread" }, ["bread"],
      ["en", "ar"]))
      .toContain("never");
    expect(adWordsWhy({ en: "Fresh", ar: "خبز", search: { keywords: ["a"],
      headlines: ["one"], descriptions: ["x", "y"] } }, [], ["en", "ar"]))
      .toContain("headlines");
  });
});

describe("days that passed before the start", () => {
  it("are planned anew and the sum is asked for again", async () => {
    const r = rig();
    let late = true;
    const start = r.ports.writers.meta!.start;
    r.ports.writers.meta!.start = async (...a) => {
      if (late) throw new StartRefused("ended", "the last day has passed");
      return start(...a);
    };
    await toBuild(r);
    const first = (await state(r)).plan;
    await approve(r);
    await r.tick(at(24 * 40));
    late = false;
    await r.tick(at(24 * 40 + 1));
    const s = await r.records.get<any>("ads-order", `${C}/${ORDER}`);
    expect(s.plan.id).not.toBe(first.id);
    expect(s.plan.startDate > first.startDate).toBe(true);
    expect(s.money).toBeUndefined();
    expect(s.moneyAsked).toBeDefined();
    expect(r.log).not.toContain("start:meta");
  });
});

describe("a regulated business", () => {
  it("sends nothing until a person releases the words", async () => {
    const r = rig({ regulated: true });
    await toBuild(r);
    expect(r.log.filter((l) => l.startsWith("build"))).toEqual([]);
    const [m] = await r.records.list<{ at: string; kind: string }>(
      "senior-queue");
    expect(m!.value.kind).toBe("ads-release");
    await r.records.put("senior-queue-work", m!.key,
      { of: m!.value.at, done: { note: "read" }, log: [] });
    await r.tick(at(2));
    expect(r.log).toContain("build:meta");
    const built = () => r.log.filter((l) => l === "build:meta").length;
    expect(built()).toBe(1);
    await r.tick(at(3));
    await r.tick(at(27));
    expect(built()).toBe(1);
    const all = await r.records.list<{ kind: string; status: string }>(
      "senior-queue");
    expect(all.filter((x) => x.value.kind === "ads-release")
      .map((x) => x.value.status)).toEqual(["cleared"]);
  });
});

describe("a pause that does not go through", () => {
  it("is the team's matter, not the client's, never silent", async () => {
    const r = rig();
    await toBuild(r);
    await approve(r);
    await r.tick(at(4));
    r.ports.run.pause = async () => { throw new Error("no answer"); };
    r.ports.run.spend = async () => ({ spentAed: 1e6, results: 0 });
    await adsRunJobs(r.e as never, r.ports, C, at(72), true);
    await adsRunJobs(r.e as never, r.ports, C, at(96), true);
    expect((await r.msgs()).map((m) => m.en).join(" "))
      .not.toContain("could not pause");
    expect((await r.records.list("senior-queue")).length).toBeGreaterThan(0);
  });
});

describe("best and first need a proof on the claims record", () => {
  const ar = "خبز طازج";
  const BOTH = ["en", "ar"] as const;
  const proof = [{ words: "the first bakery in Ajman",
    source: "trade licence dated 2019" }];
  it("refuses them with no proof", () => {
    for (const en of ["The best bread", "The first bakery in Ajman",
      "A leading bakery"]) {
      expect(adWordsWhy({ en, ar }, [], BOTH)).toContain("claim");
    }
  });
  it("passes the proven claim and nothing beside it", () => {
    const en = "Visit the first bakery in Ajman";
    expect(adWordsWhy({ en, ar }, [], BOTH, proof)).toBeNull();
    expect(adWordsWhy({ en: `${en}, the best`, ar }, [], BOTH, proof))
      .toContain("claim");
    expect(adWordsWhy({ en, ar }, [], BOTH, [{ ...proof[0]!, source: " " }]))
      .toContain("claim");
  });
  it("reads first as a rank only", () => {
    for (const en of ["10% off your first order", "First, pick a loaf",
      "Be the first to taste it"]) {
      expect(adWordsWhy({ en, ar }, [], BOTH)).toBeNull();
    }
  });
  it("never passes a guarantee", () => {
    expect(adWordsWhy({ en: "Guaranteed fresh", ar }, [], BOTH,
      [{ words: "Guaranteed fresh", source: "us" }])).toContain("claim");
  });
});
