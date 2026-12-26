import { existsSync, readFileSync, rmSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  MARKETING_FLOOR_POINTS, MarketingFloorGuidelines,
} from "@payroll/contract";
import {
  marketingFloorGuidelines, marketingFloorGuidelinesFor,
  marketingFloorPageProblems, marketingFloorSeatsRefusal,
  marketingLoadFloorGuidelines,
  marketingSelectFloorGuidelines,
} from "../../src/marketing";
import {
  checkerOn, edit, FLOOR, floorRoot, goodDraft, seat, studyOf, verdicts,
  WRITER_MODEL, writerOn, rulerOn,
} from "./floor-guide-kit";

const run = (root: string, w = writerOn, c = checkerOn) => {
  const sites = studyOf(root).sites;
  const writer = w(() => JSON.stringify(goodDraft(sites)));
  const checker = c((_, k) => verdicts(k.prompt));
  return { writer, checker, sites,
    go: () => marketingFloorGuidelines({ ruler: rulerOn(),
      root, writer, checker,
      now: () => "2026-12-17T08:00:00Z" }) };
};

describe("the floor study", () => {
  it("reads every study file, owner's and added, in full", () => {
    const s = studyOf(floorRoot());
    expect(s.files.map((f) => f.path)).toEqual(
      ["added/three-d.md", "art.md", "type.md"]);
    expect(s.sites).toHaveLength(20);
    expect(new Set(s.sites.map((x) => x.sector)))
      .toEqual(new Set(["three-d", "art", "type"]));
    expect(s.sites.map((x) => x.id)).toContain("useformat.ai/podcasts");
    expect(s.sites.map((x) => x.id)).toContain("jacquelynyakira.com");
  });
  it("gives the writer every file whole", async () => {
    const root = floorRoot();
    const r = run(root);
    await r.go();
    const first = r.writer.calls[0]!.prompt;
    for (const f of studyOf(root).files) expect(first).toContain(f.text);
  });
});

describe("the guidelines step", () => {
  it("accepts a good set and writes the page and its twin", async () => {
    const root = floorRoot();
    const r = run(root);
    const out = await r.go();
    expect(out.status).toBe("accepted");
    if (out.status !== "accepted") return;
    expect(out.costUsd).toBeCloseTo(0.5 * (1 + r.checker.calls.length));
    expect(r.writer.calls).toHaveLength(1);
    expect(r.checker.calls.length).toBeGreaterThan(0);
    const dir = path.join(root, FLOOR);
    const raw = readFileSync(path.join(root, "org/floor-guidelines.json"),
      "utf8");
    for (const l of raw.split("\n")) expect(l.length).toBeLessThanOrEqual(80);
    const twin = marketingLoadFloorGuidelines(root);
    expect(MarketingFloorGuidelines.safeParse(twin).success).toBe(true);
    expect(twin.studyHash).toBe(studyOf(root).hash);
    expect(twin.writer.model).toBe(WRITER_MODEL);
    expect(twin.checker.vendor).toBe("anthropic");
    const general = readFileSync(path.join(dir, "guidelines-general.md"),
      "utf8");
    const art = readFileSync(path.join(dir, "guidelines-art.md"), "utf8");
    const index = readFileSync(path.join(dir, "index.md"), "utf8");
    expect(general).toContain("Verified: 2026-12-17");
    expect(art).toContain("## Sector: art");
    expect(index).toContain("(guidelines-art.md)");
    expect(index).toContain("(guidelines-general.md)");
    const files = [general, art, index].map((text, i) => ({ text,
      name: ["general", "art", "index"][i]! }));
    expect(marketingFloorPageProblems(files)).toEqual([]);
    for (const p of MARKETING_FLOOR_POINTS) {
      expect(general).toContain(`### ${p}`);
    }
  });
  it("leaves the guidelines page out of the next study", async () => {
    const root = floorRoot();
    const before = studyOf(root).hash;
    await run(root).go();
    expect(studyOf(root).hash).toBe(before);
  });
});

describe("the gates a guideline must pass before the checker", () => {
  const badFirst = (root: string, plant: (d: any, ids: string[]) => void) => {
    const sites = studyOf(root).sites;
    let n = 0;
    const writer = writerOn(() => {
      const d = goodDraft(sites);
      if (n++ === 0) plant(d, sites.map((s) => s.id));
      return JSON.stringify(d);
    });
    const checker = checkerOn((_, k) => verdicts(k.prompt));
    return { writer, checker, go: () => marketingFloorGuidelines({
      ruler: rulerOn(), root,
      writer, checker, now: () => "2026-12-17T08:00:00Z" }) };
  };
  const refusedOnce = async (plant: (d: any, ids: string[]) => void,
    words: RegExp) => {
    const r = badFirst(floorRoot(), plant);
    const out = await r.go();
    expect(out.status).toBe("accepted");
    expect(out.rounds[0]!.problems.join("\n")).toMatch(words);
    expect(out.rounds[0]!.checked).toBe(false);
    expect(r.writer.calls[1]!.prompt).toMatch(words);
    expect(r.checker.calls.length).toBeGreaterThan(0);
  };
  it("refuses a guideline that cites a site not in the files", () =>
    refusedOnce((d) => { d.general[0].sites[1] = "not-a-site.example"; },
      /not-a-site\.example, which is not in the study files/));
  it("refuses a general guideline on one site", () =>
    refusedOnce((d) => { d.general[2].sites = [d.general[2].sites[0]]; },
      /general-layout: a general guideline rests on at least 2 sites/));
  it("refuses a general guideline that cites one site twice", () =>
    refusedOnce((d) => {
      d.general[2].sites = [d.general[2].sites[0], d.general[2].sites[0]];
    }, /general-layout: a site is cited twice/));
  it("refuses a point with no general guideline", () =>
    refusedOnce((d) => { d.general = d.general.filter(
      (g: any) => g.point !== "motion"); }, /point motion: no general/));
  it("refuses a sector with no guidelines", () =>
    refusedOnce((d) => { d.sectors.pop(); }, /sector \S+: no guidelines/));
  it("refuses a sector guideline on a site of another sector", () =>
    refusedOnce((d, ids) => {
      const other = ids.find((i) => i === "stripe.com")!;
      d.sectors.find((s: any) => s.sector === "art").guidelines[0].sites
        = [other];
    }, /stripe\.com, which is not a art site/));
  it("refuses a guideline that names a site", () =>
    refusedOnce((d) => {
      d.general[0].sentence = "The type scale is as large as on Stripe is.";
    }, /general-type: names Stripe/));
  it("refuses a guideline that names a site by address", () =>
    refusedOnce((d) => {
      d.general[1].sentence = "Colour is balanced the way stripe.com does it.";
    }, /general-colour: names stripe\.com/));
  it("repairs a slip of shape in a short turn, using no round", async () => {
    const root = floorRoot();
    const sites = studyOf(root).sites;
    const w = writerOn((n) => {
      const d = goodDraft(sites) as any;
      if (n === 0) d.general[0].check = "gut-feel";
      return JSON.stringify(d);
    });
    const out = await marketingFloorGuidelines({ ruler: rulerOn(),
      root, writer: w,
      checker: checkerOn((_, k) => verdicts(k.prompt)) });
    expect(out.status).toBe("accepted");
    expect(out.rounds).toHaveLength(1);
    expect(w.calls).toHaveLength(2);
    expect(w.calls[1]!.prompt).toContain("broke the shape");
    expect(w.calls[1]!.prompt).toMatch(/check/);
    expect(w.calls[1]!.prompt).not.toContain("STUDY FILE");
  });
  it("repairs an answer that is not JSON, then holds a second slip",
    async () => {
      const root = floorRoot();
      const sites = studyOf(root).sites;
      const w = writerOn((n) => n === 0 ? "Here are my thoughts."
        : JSON.stringify(goodDraft(sites)));
      const ok = await marketingFloorGuidelines({ ruler: rulerOn(),
        root, writer: w,
        checker: checkerOn((_, k) => verdicts(k.prompt)) });
      expect(ok.status).toBe("accepted");
      const bad = writerOn(() => "Still no JSON.");
      const held = await marketingFloorGuidelines({ ruler: rulerOn(),
        root: floorRoot(),
        writer: bad, checker: checkerOn(() => "{}") });
      expect(held.status).toBe("held");
      expect(bad.calls).toHaveLength(2);
    });
  it("refuses a guideline in Arabic script", () =>
    refusedOnce((d) => { d.general[0].sentence = "Body text is large "
      + "enough, as in \u0627\u0644\u0639\u0631\u0628\u064a\u0629 text."; },
    /general-type: Arabic script/));
});
