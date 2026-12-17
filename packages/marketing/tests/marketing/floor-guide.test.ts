import { existsSync, readFileSync, rmSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  MARKETING_FLOOR_POINTS, MarketingFloorGuidelines,
} from "@payroll/contract";
import {
  marketingFloorGuidelines, marketingFloorGuidelinesFor,
  marketingFloorSeatsRefusal, marketingLoadFloorGuidelines,
  marketingSelectFloorGuidelines, MARKETING_FLOOR_WRITER_MODEL,
} from "../../src/marketing";
import {
  checkerOn, edit, FLOOR, floorRoot, goodDraft, seat, studyOf, verdicts,
  writerOn,
} from "./floor-guide-kit";

const run = (root: string, w = writerOn, c = checkerOn) => {
  const sites = studyOf(root).sites;
  const writer = w(() => JSON.stringify(goodDraft(sites)));
  const checker = c((_, k) => verdicts(k.prompt));
  return { writer, checker, sites,
    go: () => marketingFloorGuidelines({ root, writer, checker,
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
    expect(out.costUsd).toBeCloseTo(1.0);
    expect(r.writer.calls).toHaveLength(1);
    expect(r.checker.calls).toHaveLength(1);
    const dir = path.join(root, FLOOR);
    const twin = MarketingFloorGuidelines.parse(JSON.parse(
      readFileSync(path.join(dir, "guidelines.json"), "utf8")));
    expect(twin.studyHash).toBe(studyOf(root).hash);
    expect(twin.writer.model).toBe("gemini-4-carbon");
    expect(twin.checker.vendor).toBe("anthropic");
    const page = readFileSync(path.join(dir, "guidelines.md"), "utf8");
    expect(page).toContain("Verified: 2026-12-17");
    expect(page).toContain("## Sector: art");
    for (const l of page.split("\n")) expect(l.length).toBeLessThanOrEqual(80);
    for (const p of MARKETING_FLOOR_POINTS) expect(page).toContain(`### ${p}`);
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
    return { writer, checker, go: () => marketingFloorGuidelines({ root,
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
    expect(r.checker.calls).toHaveLength(1);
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
  it("refuses a guideline with a wrong gate", () =>
    refusedOnce((d) => { d.general[0].check = "gut-feel"; },
      /the draft's shape is wrong.*check/));
  it("refuses an answer that is not JSON", async () => {
    const root = floorRoot();
    const sites = studyOf(root).sites;
    const w = writerOn((n) => n === 0 ? "Here are my thoughts."
      : JSON.stringify(goodDraft(sites)));
    const out = await marketingFloorGuidelines({ root, writer: w,
      checker: checkerOn((_, k) => verdicts(k.prompt)) });
    expect(out.status).toBe("accepted");
    expect(out.rounds[0]!.problems[0]).toMatch(/no JSON object/);
  });
});

describe("the checker", () => {
  it("sends a refused guideline back to the writer with the reason",
    async () => {
      const root = floorRoot();
      const sites = studyOf(root).sites;
      const w = writerOn(() => JSON.stringify(goodDraft(sites)));
      const c = checkerOn((n, k) => verdicts(k.prompt, n === 0
        ? { "general-speed": "vague: it names no number a gate can read" }
        : {}));
      const out = await marketingFloorGuidelines({ root, writer: w,
        checker: c, now: () => "2026-12-17T08:00:00Z" });
      expect(out.status).toBe("accepted");
      expect(w.calls).toHaveLength(2);
      expect(c.calls).toHaveLength(2);
      expect(w.calls[1]!.prompt).toContain(
        "general-speed: vague: it names no number a gate can read");
      expect(out.rounds[0]!.refused.map((v) => v.id))
        .toEqual(["general-speed"]);
      if (out.status === "accepted") expect(out.guidelines.rounds).toBe(1);
    });
  it("holds it for the operator after two rounds back, writing nothing",
    async () => {
      const root = floorRoot();
      const sites = studyOf(root).sites;
      const w = writerOn(() => JSON.stringify(goodDraft(sites)));
      const c = checkerOn((_, k) => verdicts(k.prompt,
        { "general-motion": "below what the files show" }));
      const out = await marketingFloorGuidelines({ root, writer: w,
        checker: c });
      expect(out.status).toBe("held");
      expect(w.calls).toHaveLength(3);
      expect(c.calls).toHaveLength(3);
      expect(out.costUsd).toBeCloseTo(3.0);
      expect(existsSync(path.join(root, FLOOR, "guidelines.json")))
        .toBe(false);
      expect(existsSync(path.join(root, FLOOR, "guidelines.md")))
        .toBe(false);
    });
  it("holds a run whose checker leaves a guideline without a verdict",
    async () => {
      const root = floorRoot();
      const sites = studyOf(root).sites;
      const w = writerOn(() => JSON.stringify(goodDraft(sites)));
      const c = checkerOn(() => JSON.stringify({ verdicts: [
        { id: "general-type", ok: true, why: "fine" }] }));
      const out = await marketingFloorGuidelines({ root, writer: w,
        checker: c });
      expect(out.status).toBe("held");
      if (out.status === "held") expect(out.why).toMatch(/no verdict for/);
      expect(existsSync(path.join(root, FLOOR, "guidelines.json")))
        .toBe(false);
    });
  it("holds a run whose checker refuses without a reason", async () => {
    const root = floorRoot();
    const sites = studyOf(root).sites;
    const out = await marketingFloorGuidelines({ root,
      writer: writerOn(() => JSON.stringify(goodDraft(sites))),
      checker: checkerOn(() => JSON.stringify({ verdicts: [
        { id: "general-type", ok: false, why: "" }] })) });
    expect(out.status).toBe("held");
  });
  it("holds a run whose writer gives no answer", async () => {
    const root = floorRoot();
    const out = await marketingFloorGuidelines({ root,
      writer: writerOn(() => new Error("relay down")),
      checker: checkerOn(() => "{}") });
    expect(out.status).toBe("held");
    if (out.status === "held") expect(out.why).toMatch(/relay down/);
  });
});

describe("the seats", () => {
  const w = { id: "w", vendor: "google", model: "gemini-4-carbon" };
  const c = { id: "c", vendor: "anthropic", model: "claude-sonnet-5-5" };
  it("accepts the creative director and the other family", () =>
    expect(marketingFloorSeatsRefusal(w, c)).toBeNull());
  it("refuses a checker of the writer's own family", () =>
    expect(marketingFloorSeatsRefusal(w, { ...c, vendor: "google" }))
      .toMatch(/other model family/));
  it("refuses a writer that is not the creative director's model", () =>
    expect(marketingFloorSeatsRefusal({ ...w, model: "claude-opus-5-5",
      vendor: "anthropic" }, { ...c, vendor: "google" }))
      .toMatch(/creative director/));
  it("refuses a cheap checker", () =>
    expect(marketingFloorSeatsRefusal(w, { ...c, model: "claude-haiku-5-5" }))
      .toMatch(/no cheap model/));
  it("throws before any call when the seats are wrong", async () => {
    const root = floorRoot();
    const wr = seat("anthropic", "claude-sonnet-5-5", () => "{}");
    await expect(marketingFloorGuidelines({ root, writer: wr,
      checker: checkerOn(() => "{}") })).rejects.toThrow(/creative director/);
    expect(wr.calls).toHaveLength(0);
  });
  it("names the creative director's model as org/runtime.json does", () => {
    const rt = JSON.parse(readFileSync(path.resolve(__dirname,
      "../../../../org/runtime.json"), "utf8"));
    expect(rt.models["creative-director"]).toBe(MARKETING_FLOOR_WRITER_MODEL);
  });
});

describe("a changed study file makes the guidelines stale", () => {
  it("refuses them until the step is run again", async () => {
    const root = floorRoot();
    expect(() => marketingLoadFloorGuidelines(root)).toThrow(/none written/);
    await run(root).go();
    expect(marketingLoadFloorGuidelines(root).sites).toHaveLength(20);
    edit(root, "type.md", (t) => `${t}\nOne more thing we saw.\n`);
    expect(() => marketingLoadFloorGuidelines(root)).toThrow(/stale/);
    expect(() => marketingFloorGuidelinesFor("type", root))
      .toThrow(/stale/);
    await run(root).go();
    expect(marketingFloorGuidelinesFor("type", root).mapped).toBe(true);
  });
  it("is stale when a study file is added or removed", async () => {
    const root = floorRoot();
    await run(root).go();
    rmSync(path.join(root, FLOOR, "added", "three-d.md"));
    expect(() => marketingLoadFloorGuidelines(root)).toThrow(/stale/);
  });
  it("refuses a twin whose guideline cites an unknown site", async () => {
    const root = floorRoot();
    const out = await run(root).go();
    if (out.status !== "accepted") throw new Error("not accepted");
    const bad = structuredClone(out.guidelines);
    bad.general[0]!.sites = ["unknown.example", bad.general[0]!.sites[0]!];
    expect(MarketingFloorGuidelines.safeParse(bad).success).toBe(false);
    const one = structuredClone(out.guidelines);
    one.general[0]!.sites = [one.general[0]!.sites[0]!];
    expect(MarketingFloorGuidelines.safeParse(one).success).toBe(false);
  });
});

describe("the guidelines a sector must meet", () => {
  it("is the general set plus the sector's own", async () => {
    const root = floorRoot();
    await run(root).go();
    const s = marketingFloorGuidelinesFor("art", root);
    expect(s.mapped).toBe(true);
    expect(s.guidelines.map((g) => g.id)).toEqual([
      ...MARKETING_FLOOR_POINTS.map((p) => `general-${p}`),
      "art-first-screen"]);
  });
  it("is the general set alone for a sector no file speaks of", async () => {
    const root = floorRoot();
    await run(root).go();
    const s = marketingSelectFloorGuidelines(
      marketingLoadFloorGuidelines(root), "bakery");
    expect(s.mapped).toBe(false);
    expect(s.guidelines).toHaveLength(MARKETING_FLOOR_POINTS.length);
  });
});
