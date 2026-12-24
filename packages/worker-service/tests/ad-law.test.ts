// A regulated ad's words are read against the law pages, by no person
// of ours: fine, needs a number the client is asked for, or not allowed.
import { describe, expect, it } from "vitest";
import { permitSaid, type AdLawPort } from "../src";
import { at, C, ORDER, own, rig, START, type Rig } from "./ads-kit";

const NEED = { verdict: "number", need: "medical-ad-permit",
  name: { en: "medical advertisement permit",
    ar: "تصريح الإعلان الطبي" },
  page: "healthcare-advertising.md", line: 1, quote: "q" } as const;
const one = (p: string) => async (q: { platform: string }) =>
  q.platform === p ? NEED : { verdict: "fine" as const };
const NO = { verdict: "not-allowed", why: "it promises a cure",
  page: "healthcare-advertising.md", line: 2, quote: "q" } as const;

type State = { creatives: Record<string, { creative: { text:
  { en: string; ar: string } }; status: string }>;
held: Record<string, string[]> };
const state = async (r: Rig) =>
  (await r.records.get<State>("ads-order", `${C}/${ORDER}`))!;
const builds = (r: Rig) => r.log.filter((l) => l.startsWith("build"));
const asked = async (r: Rig) => (await r.msgs()).filter((m) =>
  m.en.includes("medical advertisement permit"));

async function toBuild(r: Rig, law: AdLawPort) {
  r.ports.law = law;
  await r.pay();
  r.st.linked = [own("meta"), own("tiktok")];
  await r.tick(START);
  r.act({ kind: "approve-creative", creative: "cr-meta" });
  r.act({ kind: "approve-creative", creative: "cr-tiktok" });
  await r.tick(at(1));
}
const lawOf = (read: AdLawPort["read"]): AdLawPort =>
  ({ read, road: async () => "show the clinic's opening hours" });

describe("a regulated ad that needs a number", () => {
  const law = lawOf(async (q) => q.client && q.platform === "meta"
    ? NEED : { verdict: "fine" });

  it("asks once, holds that ad and builds the rest", async () => {
    const r = rig({ regulated: true });
    await toBuild(r, law);
    await r.tick(at(2));
    expect(await asked(r)).toHaveLength(1);
    expect(builds(r)).toEqual(["build:tiktok"]);
    expect((await state(r)).held["meta"]![0]).toContain("number");
    expect(await r.records.list("senior-queue")).toEqual([]);
  });

  it("takes the answer, files it and releases the ad", async () => {
    const r = rig({ regulated: true });
    await toBuild(r, law);
    r.act({ kind: "permit-number", need: NEED.need, number: "no idea",
      at: at(2) });
    await r.tick(at(2));
    expect(builds(r)).toEqual(["build:tiktok"]);
    r.act({ kind: "permit-number", need: NEED.need, number: "MOH-48213",
      at: at(3) });
    await r.tick(at(3));
    expect(builds(r)).toContain("build:meta");
    expect((await state(r)).creatives["cr-meta"]!.creative.text.en)
      .toContain("MOH-48213");
    expect(await r.records.get("client-permit", `${C}/${NEED.need}`))
      .toMatchObject({ number: "MOH-48213" });
  });
});

describe("a regulated ad that is not allowed", () => {
  it("goes back to the writer twice, then takes another road",
    async () => {
      const r = rig({ regulated: true });
      const notes: string[] = [];
      r.ports.preview.rewrite = async (_c, _o, old, note) => {
        notes.push(note);
        return { ...old, text: { en: `again ${notes.length}`, ar: "" } };
      };
      await toBuild(r, lawOf(async (q) => q.platform === "meta" ? NO
        : { verdict: "fine" }));
      for (let h = 2; h < 9; h += 1) await r.tick(at(h));
      expect(notes[0]).toContain("it promises a cure");
      expect(notes[0]).toContain("healthcare-advertising.md");
      expect(notes[2]).toContain("opening hours");
      expect(builds(r)).not.toContain("build:meta");
    });
});

describe("an ordinary regulated ad", () => {
  it("passes with no question and no person", async () => {
    const r = rig({ regulated: true });
    await toBuild(r, lawOf(async () => ({ verdict: "fine" })));
    await r.tick(at(2));
    expect(builds(r)).toEqual(["build:meta", "build:tiktok"]);
    expect(await asked(r)).toHaveLength(0);
    expect(await r.records.list("senior-queue")).toEqual([]);
  });

  it("is held, never passed, when no reading is joined", async () => {
    const r = rig({ regulated: true });
    await r.pay();
    r.st.linked = [own("meta"), own("tiktok")];
    await r.tick(START);
    r.act({ kind: "approve-creative", creative: "cr-meta" });
    r.act({ kind: "approve-creative", creative: "cr-tiktok" });
    await r.tick(at(1));
    await r.tick(at(2));
    expect(builds(r)).toEqual([]);
  });
});

describe("a waiting ad holds only itself", () => {
  const paid = async (r: Rig) => {
    const s = (await r.records.get<{ plan: { id: string;
      totalAed: number } }>("ads-order", `${C}/${ORDER}`))!;
    r.act({ kind: "approve-money", plan: s.plan.id, at: at(2),
      totalAed: s.plan.totalAed });
  };

  it("takes the payment and starts the others", async () => {
    const r = rig({ regulated: true });
    await toBuild(r, lawOf(one("meta")));
    await r.tick(at(2));
    await paid(r);
    await r.tick(at(3));
    expect(r.log).toContain("start:tiktok");
    expect(r.log).not.toContain("start:meta");
  });

  it("builds and starts it when the number arrives later", async () => {
    const r = rig({ regulated: true });
    await toBuild(r, lawOf(one("meta")));
    await r.tick(at(2));
    await paid(r);
    await r.tick(at(3));
    r.act({ kind: "permit-number", need: NEED.need, number: "MOH-48213",
      at: at(4) });
    await r.tick(at(4));
    expect(r.log).toContain("build:meta");
    expect(r.log).toContain("start:meta");
  });
});

describe("the number typed in the client's chat", () => {
  it("files it and releases the ad with no other act", async () => {
    const r = rig({ regulated: true });
    await toBuild(r, lawOf(one("meta")));
    await r.tick(at(2));
    const say = (text: string) => permitSaid(r.records, C, text, at(3));
    expect(await say("when will my ads run?")).toBeNull();
    expect(await say("its 12")).toBe("not-a-number");
    expect(await say("Our licence number is MOH-48213")).toBe("filed");
    await r.tick(at(3));
    expect(r.log).toContain("build:meta");
    expect(await say("MOH-99999")).toBeNull();
  });
});
