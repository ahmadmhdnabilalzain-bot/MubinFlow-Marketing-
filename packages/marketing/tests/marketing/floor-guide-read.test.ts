// The checker reads the study of the sites a guideline rests on, no more
// (LEDGER 4mq): sections of a file by site, batches by sector and by
// packed sections, and a round back that reads only what changed.
import { describe, expect, it } from "vitest";
import {
  marketingFloorSections, marketingFloorGuidelines, MARKETING_FLOOR_LIMITS,
} from "../../src/marketing";
import {
  floorCheckBatches, floorFoldVerdicts, MARKETING_FLOOR_CHECK_BATCH_CHARS,
} from "../../src/marketing/services/floor-guide-check";
import {
  floorWriterPrompt, readFloorPatch,
} from "../../src/marketing/services/floor-guide-prompts";
import {
  checkerOn, floorRoot, goodDraft, onceRefusing, studyOf, writerOn, rulerOn,
} from "./floor-guide-kit";

describe("a study file in the sections of its sites", () => {
  it("gives each site its own section, to the next site's heading", () => {
    const f = studyOf(floorRoot()).files.find((x) => x.path === "type.md")!;
    const s = marketingFloorSections(f);
    expect([...s.keys()]).toEqual(["teamworkgraph.com", "six.locomotive.ca",
      "landonorris.com", "joshwcomeau.com", "jacquelynyakira.com"]);
    expect(s.get("teamworkgraph.com")).toContain("Teamwork Graph");
    expect(s.get("teamworkgraph.com")).not.toContain("Locomotive Dynasty");
    expect(s.get("six.locomotive.ca")).toContain("Locomotive Dynasty");
  });
  it("ends a section at a heading of its own level or higher", () => {
    const s = marketingFloorSections({ path: "x.md", text: [
      "## One (https://one.example)", "a", "### detail", "b",
      "## Notes", "c", "## Two (https://two.example)", "d"].join("\n") });
    expect(s.get("one.example")).toContain("detail");
    expect(s.get("one.example")).not.toContain("Notes");
    expect(s.get("two.example")).toBe("## Two (https://two.example)\nd");
  });
});

describe("the batches that check a draft", () => {
  it("makes one item of each guideline and each site it cites", () => {
    const study = studyOf(floorRoot());
    const d = goodDraft(study.sites);
    const items = floorCheckBatches(study, d).flatMap((b) => b.items);
    const want = [...d.general, ...d.sectors.flatMap((s) => s.guidelines)]
      .flatMap((g) => g.sites.map((s) => `${g.id}@${s}`)).sort();
    expect(items.map((i) => i.id).sort()).toEqual(want);
  });
  it("gives an item the section of its site and no other study", () => {
    const study = studyOf(floorRoot());
    const d = goodDraft(study.sites);
    const g = d.general[0]!;
    const bs = floorCheckBatches(study, { ...d, general: [g], sectors: [
      { ...d.sectors[0]!, guidelines: [d.sectors[0]!.guidelines[0]!] }] });
    const mine = bs.filter((b) => b.items.some((i) => i.guideline === g.id));
    expect(mine.length).toBeGreaterThan(0);
    for (const id of g.sites) {
      expect(mine.map((b) => b.data).join()).toContain(
        `SITE SECTION ${id}`);
    }
    const all = bs.map((b) => b.data).join("\n");
    const unused = study.sites.filter((s) => ![...g.sites,
      ...d.sectors[0]!.guidelines[0]!.sites].includes(s.id));
    for (const s of unused) {
      expect(all).not.toContain(`SITE SECTION ${s.id}`);
    }
  });
  it("sends the section of a site and nothing more of the study", () => {
    const study = studyOf(floorRoot());
    const d = goodDraft(study.sites);
    const text = new Map(study.files.flatMap(
      (f) => [...marketingFloorSections(f)]));
    for (const b of floorCheckBatches(study, d)) {
      const want = b.sites.map((x) => `===== SITE SECTION ${x.id} =====\n`
        + text.get(x.id)).join("\n\n");
      expect(b.data).toBe(want);
    }
  });
  it("reads each cited section once, however many guidelines cite it", () => {
    const study = studyOf(floorRoot());
    const d = goodDraft(study.sites);
    const text = floorCheckBatches(study, d).map((b) => b.data).join("\n");
    const marks = [...text.matchAll(/SITE SECTION (\S+) =====/g)]
      .map((m) => m[1]);
    expect(new Set(marks).size).toBe(marks.length);
  });
  it("packs the sites into batches no longer than the limit", () => {
    const study = studyOf(floorRoot());
    const d = goodDraft(study.sites);
    const bs = floorCheckBatches(study, d, new Map(), 9_000);
    expect(bs.length).toBeGreaterThan(1);
    expect(floorCheckBatches(study, d, new Map(),
      MARKETING_FLOOR_CHECK_BATCH_CHARS).length).toBeLessThan(bs.length);
  });
  it("folds the verdicts on the items into one for each guideline", () => {
    const v = floorFoldVerdicts([
      { id: "g1@a.com", ok: true, why: "" },
      { id: "g1@b.com", ok: false, why: "not here" },
      { id: "g2@a.com", ok: true, why: "" }]);
    expect(v).toEqual([{ id: "g1", ok: false, why: "b.com: not here" },
      { id: "g2", ok: true, why: "" }]);
  });
  it("leaves out a guideline already found good as it stands", () => {
    const study = studyOf(floorRoot());
    const d = goodDraft(study.sites);
    const known = new Map(d.general.map((g) => [g.id, JSON.stringify(g)]));
    const left = floorCheckBatches(study, d, known).flatMap((b) => b.items)
      .map((i) => i.guideline);
    expect(left.some((id) => id.startsWith("general-"))).toBe(false);
    expect(left.length).toBeGreaterThan(0);
  });
});

describe("a round back reads only what changed", () => {
  it("does not read a guideline it has already passed", async () => {
    const root = floorRoot();
    const study = studyOf(root);
    const w = writerOn(() => JSON.stringify(goodDraft(study.sites)));
    const c = checkerOn(onceRefusing({ "general-type": "vague" }));
    const out = await marketingFloorGuidelines({ ruler: rulerOn(),
      root, writer: w,
      checker: c });
    expect(out.status).toBe("accepted");
    const readAgain = c.calls.filter((k) =>
      k.prompt.includes('"id":"art-first-screen@'));
    expect(readAgain).toHaveLength(1);
    expect(c.calls.filter((k) => k.prompt.includes('"id":"general-type@')))
      .toHaveLength(2);
  });
});

describe("a round back changes few guidelines", () => {
  const MAX = MARKETING_FLOOR_LIMITS.patchMax;
  it("refuses a patch of more than the most, not an unchanged one", () => {
    const study = studyOf(floorRoot());
    const base = goodDraft(study.sites);
    const same = JSON.stringify({ general: base.general,
      sectors: base.sectors });
    expect(readFloorPatch(same, base)).toEqual(base);
    const added = (n: number) => Array.from({ length: n }, (_, i) => ({
      ...base.general[0]!, id: `added-${i}` }));
    expect(() => readFloorPatch(JSON.stringify({ general: added(MAX + 1) }),
      base)).toThrow(new RegExp(`${MAX + 1} changes; a round back changes `
      + `at most ${MAX}`));
    const many = base.general.map((g, i) => ({ ...g,
      sentence: `${g.sentence} Changed ${i}.` }));
    expect(readFloorPatch(JSON.stringify({ general: many.slice(0, 5) }),
      base).general[0]!.sentence).toMatch(/Changed 0/);
  });
  it("moves a guideline given in another list, never keeps it twice", () => {
    const base = goodDraft(studyOf(floorRoot()).sites);
    const sector = base.sectors[0]!;
    const g = sector.guidelines[0]!;
    const out = readFloorPatch(JSON.stringify({ general: [{ ...g,
      sites: base.general[0]!.sites }] }), base);
    const ids = [...out.general, ...out.sectors.flatMap(
      (s) => s.guidelines)].map((x) => x.id);
    expect(ids.filter((id) => id === g.id)).toHaveLength(1);
    expect(out.general.some((x) => x.id === g.id)).toBe(true);
    expect(out.sectors.some((s) => s.sector === sector.sector)).toBe(false);
  });
  it("puts the points sent back and the counts on the first page", () => {
    const study = studyOf(floorRoot());
    const base = goodDraft(study.sites);
    const q = floorWriterPrompt(study, { draft: "{}", base,
      why: ["general-speed: x.com: not backed | as it stands: {}"] });
    expect(q.startsWith("SENT BACK:\n- general-speed: x.com")).toBe(true);
    expect(q.indexOf("COUNTS NOW: general 10;")).toBeLessThan(
      q.indexOf("SITE IDS:"));
    expect(q).toContain(`${base.sectors[0]!.sector} 1`);
    expect(q.indexOf("SENT BACK:")).toBeLessThan(q.indexOf("Round 2:"));
  });
  it("tells the writer how many it may change", () => {
    const study = studyOf(floorRoot());
    expect(floorWriterPrompt(study, { draft: "{}", why: ["x"],
      base: { general: [], sectors: [] } }))
      .toContain(`Change at most ${MAX} guidelines.`);
    expect(floorWriterPrompt(study, { draft: "{}", why: ["x"],
      base: { general: [], sectors: [] } })).toContain(
      "Change only the guidelines sent back");
  });
});
