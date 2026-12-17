import { existsSync, readFileSync, rmSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  MARKETING_FLOOR_POINTS, MarketingFloorGuidelines,
} from "@payroll/contract";
import {
  marketingFloorGuidelines, marketingFloorGuidelinesFor,
  marketingFloorSeatsRefusal, marketingLoadFloorGuidelines,
  marketingSelectFloorGuidelines,
} from "../../src/marketing";
import {
  checkerOn, edit, FLOOR, floorRoot, goodDraft, seat, studyOf, verdicts,
  WRITER_MODEL, writerOn,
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
    expect(twin.writer.model).toBe(WRITER_MODEL);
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
  it("repairs a slip of shape in a short turn, using no round", async () => {
    const root = floorRoot();
    const sites = studyOf(root).sites;
    const w = writerOn((n) => {
      const d = goodDraft(sites) as any;
      if (n === 0) d.general[0].check = "gut-feel";
      return JSON.stringify(d);
    });
    const out = await marketingFloorGuidelines({ root, writer: w,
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
      const ok = await marketingFloorGuidelines({ root, writer: w,
        checker: checkerOn((_, k) => verdicts(k.prompt)) });
      expect(ok.status).toBe("accepted");
      const bad = writerOn(() => "Still no JSON.");
      const held = await marketingFloorGuidelines({ root: floorRoot(),
        writer: bad, checker: checkerOn(() => "{}") });
      expect(held.status).toBe("held");
      expect(bad.calls).toHaveLength(2);
    });
  it("refuses a guideline in Arabic script", () =>
    refusedOnce((d) => { d.general[0].sentence = "Body text is large "
      + "enough, as in \u0627\u0644\u0639\u0631\u0628\u064a\u0629 text."; },
    /general-type: Arabic script/));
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
    const w = writerOn(() => new Error("relay down"));
    const out = await marketingFloorGuidelines({ root, writer: w,
      checker: checkerOn(() => "{}") });
    expect(out.status).toBe("held");
    expect(w.calls).toHaveLength(1);
    if (out.status === "held") expect(out.why).toMatch(/relay down/);
  });
  it("limits every writer answer so it ends before the relay's", async () => {
    const root = floorRoot();
    const sites = studyOf(root).sites;
    const asks: (number | undefined)[] = [];
    const w = writerOn(() => JSON.stringify(goodDraft(sites)));
    const real = w.ask;
    w.ask = (a) => { asks.push(a.maxOutputTokens); return real(a); };
    const c = checkerOn((_, k) => verdicts(k.prompt));
    const seen: (number | undefined)[] = [];
    const cReal = c.ask;
    c.ask = (a) => { seen.push(a.maxOutputTokens); return cReal(a); };
    await marketingFloorGuidelines({ root, writer: w, checker: c });
    expect(asks).toEqual([12000]);
    expect(seen).toEqual([undefined]);
  });
});

describe("a round back asks only for what changes", () => {
  it("merges the changes into the last draft by id", async () => {
    const root = floorRoot();
    const sites = studyOf(root).sites;
    const full = goodDraft(sites);
    const fixed = { ...full.general[8]!, sentence:
      "The largest paint is under 2.5 s on a plain phone connection." };
    const w = writerOn((n) => n === 0 ? JSON.stringify(full)
      : JSON.stringify({ general: [fixed], drop: ["general-motion"] }));
    const c = checkerOn((n, k) => verdicts(k.prompt, n === 0
      ? { "general-speed": "vague" } : {}));
    const out = await marketingFloorGuidelines({ root, writer: w,
      checker: c });
    expect(w.calls[1]!.prompt).toContain("only the guidelines you change");
    expect(out.status).toBe("held");
    expect(out.rounds[1]!.problems.join()).toMatch(/point motion: no general/);
  });
  it("accepts the patched draft when it is whole again", async () => {
    const root = floorRoot();
    const sites = studyOf(root).sites;
    const full = goodDraft(sites);
    const fixed = { ...full.general[8]!, sentence:
      "The largest paint is under 2.5 s on a plain phone connection." };
    const w = writerOn((n) => n === 0 ? JSON.stringify(full)
      : JSON.stringify({ general: [fixed] }));
    const c = checkerOn((n, k) => verdicts(k.prompt, n === 0
      ? { "general-speed": "vague" } : {}));
    const out = await marketingFloorGuidelines({ root, writer: w,
      checker: c });
    expect(out.status).toBe("accepted");
    if (out.status !== "accepted") return;
    expect(out.guidelines.general).toHaveLength(10);
    expect(out.guidelines.general.find((g) => g.id === "general-speed")
      ?.sentence).toMatch(/under 2\.5 s on a plain/);
  });
});
