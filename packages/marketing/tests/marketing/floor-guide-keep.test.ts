import { readFileSync, rmSync, writeFileSync } from "node:fs";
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

const run = (root: string) => {
  const sites = studyOf(root).sites;
  const writer = writerOn(() => JSON.stringify(goodDraft(sites)));
  const checker = checkerOn((_, k) => verdicts(k.prompt));
  return { go: () => marketingFloorGuidelines({ root, writer, checker,
    now: () => "2026-12-17T08:00:00Z" }) };
};

describe("the seats", () => {
  const w = { id: "w", vendor: "google", model: WRITER_MODEL };
  const c = { id: "c", vendor: "anthropic", model: "claude-sonnet-5-5" };
  it("accepts the creative director and the other family", () =>
    expect(marketingFloorSeatsRefusal(w, c, WRITER_MODEL)).toBeNull());
  it("refuses a checker of the writer's own family", () =>
    expect(marketingFloorSeatsRefusal(w, { ...c, vendor: "google" },
      WRITER_MODEL))
      .toMatch(/other model family/));
  it("refuses a writer that is not the creative director's model", () =>
    expect(marketingFloorSeatsRefusal({ ...w, model: "claude-opus-5-5",
      vendor: "anthropic" }, { ...c, vendor: "google" }, WRITER_MODEL))
      .toMatch(/creative director/));
  it("refuses a cheap checker", () =>
    expect(marketingFloorSeatsRefusal(w, { ...c, model: "claude-haiku-5-5" },
      WRITER_MODEL))
      .toMatch(/no cheap model/));
  it("throws before any call when the seats are wrong", async () => {
    const root = floorRoot();
    const wr = seat("anthropic", "claude-sonnet-5-5", () => "{}");
    await expect(marketingFloorGuidelines({ root, writer: wr,
      checker: checkerOn(() => "{}") })).rejects.toThrow(/creative director/);
    expect(wr.calls).toHaveLength(0);
  });
  it("follows org/runtime.json, not a model held in code", async () => {
    const root = floorRoot();
    const rt = path.join(root, "org/runtime.json");
    const j = JSON.parse(readFileSync(rt, "utf8"));
    j.models["creative-director"] = "gemini-9-test";
    writeFileSync(rt, JSON.stringify(j));
    const w = writerOn(() => "{}");
    await expect(marketingFloorGuidelines({ root, writer: w,
      checker: checkerOn(() => "{}") })).rejects.toThrow(/gemini-9-test/);
    expect(w.calls).toHaveLength(0);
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

const partial = (sites: { id: string; sector: string }[]) =>
  (_n: number, c: { prompt: string }) => {
    const d = goodDraft(sites);
    const asked = /guidelines of these sectors: ([^.]+)\./
      .exec(c.prompt)?.[1]?.split(", ");
    return JSON.stringify(asked === undefined ? { general: d.general }
      : { sectors: d.sectors.filter((s) => asked.includes(s.sector)) });
  };

describe("a long study is drafted in parts", () => {
  it("asks for the general set, then each batch from its own files",
    async () => {
      const root = floorRoot();
      const study = studyOf(root);
      const w = writerOn(partial(study.sites));
      const c = checkerOn((_, k) => verdicts(k.prompt));
      const out = await marketingFloorGuidelines({ root, writer: w,
        checker: c, oneCallChars: 0, batchChars: 1 });
      expect(out.status).toBe("accepted");
      expect(w.calls).toHaveLength(4);
      expect(w.calls[0]!.prompt).toContain("write only the general");
      for (const f of study.files) {
        expect(w.calls[0]!.prompt).toContain(f.text);
      }
      const art = study.files.find((f) => f.path === "art.md")!;
      const type = study.files.find((f) => f.path === "type.md")!;
      const sector = w.calls.slice(1).find((k) =>
        k.prompt.includes("these sectors: art."))!;
      expect(sector.prompt).toContain(art.text);
      expect(sector.prompt).not.toContain(type.text);
      expect(c.calls.length).toBeGreaterThan(0);
      if (out.status === "accepted") {
        expect(out.guidelines.sectors).toHaveLength(3);
      }
    });
  it("does so by itself once the study is long", async () => {
    const root = floorRoot();
    edit(root, "type.md", (t) => `${t}\n${"A line of notes.\n".repeat(8000)}`);
    const sites = studyOf(root).sites;
    const w = writerOn(partial(sites));
    const out = await marketingFloorGuidelines({ root, writer: w,
      checker: checkerOn((_, k) => verdicts(k.prompt)) });
    expect(out.status).toBe("accepted");
    expect(w.calls.length).toBeGreaterThan(1);
    expect(w.calls[0]!.prompt).toContain("write only the general");
  });
  it("counts a slip of a part against the run's failure budget",
    async () => {
      const root = floorRoot();
      const sites = studyOf(root).sites;
      const f = partial(sites);
      // a slip (one), then a part that fails twice (two and three)
      const w = writerOn((n, c) => n === 0 ? JSON.stringify({ general: [] })
        : n >= 2 ? new Error("HTTP 524") : f(n, c));
      const out = await marketingFloorGuidelines({ root, writer: w,
        checker: checkerOn(() => "{}"), oneCallChars: 0, batchChars: 1 });
      expect(out.status).toBe("held");
      expect(w.calls).toHaveLength(4);
      if (out.status === "held") {
        expect(out.why).toMatch(/failure budget of 2 is used/);
      }
    });
  it("keeps a short study to one call", async () => {
    const root = floorRoot();
    const sites = studyOf(root).sites;
    const w = writerOn(() => JSON.stringify(goodDraft(sites)));
    await marketingFloorGuidelines({ root, writer: w,
      checker: checkerOn((_, k) => verdicts(k.prompt)) });
    expect(w.calls).toHaveLength(1);
  });
  it("holds the run when a part gets no answer", async () => {
    const root = floorRoot();
    const sites = studyOf(root).sites;
    const f = partial(sites);
    const w = writerOn((n, c) => n >= 1 ? new Error("HTTP 524") : f(n, c));
    const out = await marketingFloorGuidelines({ root, writer: w,
      checker: checkerOn(() => "{}"), oneCallChars: 0 });
    expect(out.status).toBe("held");
    expect(w.calls).toHaveLength(4);
  });
});

describe("a held run resumes without paying for its answered parts", () => {
  it("asks only for the parts it does not have", async () => {
    const root = floorRoot();
    const sites = studyOf(root).sites;
    const dir = path.join(root, "parts");
    const d = goodDraft(sites);
    const say = (n: number, c: { prompt: string }) => {
      const asked = /guidelines of these sectors: ([^.]+)\./
        .exec(c.prompt)?.[1]?.split(", ");
      return n >= 2 && asked !== undefined ? new Error("HTTP 524")
        : JSON.stringify(asked === undefined ? { general: d.general }
          : { sectors: d.sectors.filter((s) => asked.includes(s.sector)) });
    };
    const first = writerOn(say);
    const held = await marketingFloorGuidelines({ root, writer: first,
      checker: checkerOn(() => "{}"), oneCallChars: 0, batchChars: 1,
      partsDir: dir });
    expect(held.status).toBe("held");
    const again = writerOn(partial(sites));
    const out = await marketingFloorGuidelines({ root, writer: again,
      checker: checkerOn((_, k) => verdicts(k.prompt)), oneCallChars: 0,
      batchChars: 1, partsDir: dir });
    expect(out.status).toBe("accepted");
    expect(again.calls.length).toBeLessThan(4);
    expect(again.calls.some((c) => c.prompt.includes(
      "write only the general"))).toBe(false);
  });
});
