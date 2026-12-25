import { beforeAll, describe, expect, it } from "vitest";
import { median, topQuarter } from "@payroll/marketing-beat-gate";
import { planMix, POSTS, BASE_MIX } from "@payroll/marketing-package-plan";
import { runSocialChain, type ChainRecord } from "../src";
import { world } from "./world";

let w: ReturnType<typeof world>;
let rec: ChainRecord;

beforeAll(async () => {
  w = world();
  const r = await runSocialChain(w.input, w.seams);
  if (!r.ok) throw new Error(`stopped: ${JSON.stringify(r.stopped)}`);
  rec = r.record;
});

describe("steps 1 and 2: shop to rivals", () => {
  it("reads the shop and asks for rivals in the shop's own lines", () => {
    expect(rec.profile.counts.total).toBe(4);
    expect(rec.profile.method).toBe("shopify-json");
    const cats = rec.profile.categories.map((c) => c.name.toLowerCase());
    const q = w.searchSeen.join(" ").toLowerCase();
    expect(cats.some((c) => q.includes(c))).toBe(true);
  });
  it("keeps the ranked shortlist with its evidence", () => {
    const top = rec.shortlist.top;
    expect(top.map((s) => s.name)).toEqual(["Little Haven", "Cot Crib",
      "Nestlings", "Snoozy", "Oak Baby", "Dream Cot"]);
    expect(top.every((s) => s.verified === true)).toBe(true);
    expect(top[0]!.nicheEvidence.length).toBeGreaterThan(0);
    const why = rec.shortlist.rejected.map((r) => r.reason).join(" ");
    expect(why).toMatch(/different line/);
    expect(why).toMatch(/not clearly UAE/);
  });
});

describe("steps 3 to 5: the study", () => {
  it("studies the five best-ranked rivals, the sixth in reserve", () => {
    expect(rec.study.rivals.map((r) => r.handle)).toEqual(
      rec.shortlist.top.slice(0, 5).map((s) => s.handle));
    expect(rec.study.roster.map((r) => r.state)).toEqual(["studied",
      "studied", "studied", "studied", "studied", "reserve"]);
  });
  it("takes the 30 most recent posts of an account", () => {
    expect(rec.study.client.posts).toBe(30);
    const first = rec.study.rivals[0]!.study;
    expect(first.posts).toBe(30);
    expect(first.account.listing.posts).toHaveLength(30);
    expect(rec.study.rivals[1]!.study.posts).toBe(14);
    expect(rec.study.rivals[1]!.study.note).toMatch(/only 14 posts/);
  });
  it("gives every piece a dossier and every account a report", () => {
    for (const a of [rec.study.client, ...rec.study.rivals
      .map((r) => r.study)]) {
      expect(a.account.dossiers).toHaveLength(a.posts);
      expect(a.report.endsWith(".md")).toBe(true);
    }
  });
  it("passes the shop's product lines on as the study's topics", () => {
    const lines = rec.profile.categories.map((c) => c.name.toLowerCase());
    const unused = rec.study.client.account.findings.gaps.topics;
    expect(unused.every((t) => lines.includes(t.toLowerCase())))
      .toBe(true);
  });
  it("keeps the cost of watching: paid once per file", () => {
    const c = rec.watchCost;
    expect(c).toEqual(rec.study.watch);
    expect(c.cacheHits).toBeGreaterThan(0);
    expect(w.describer.calls.length).toBe(c.films - c.cacheHits);
    expect(c.secondsPaid).toBeCloseTo(3 * w.describer.calls.length, 0);
    expect(c.estimate).toBeCloseTo(c.secondsPaid * 0.01, 5);
  });
});

describe("step 6: the bar comes from the dossiers", () => {
  it("is the best of the client's median and the rivals' top quarters",
    () => {
      const accs = [rec.study.client, ...rec.study.rivals
        .map((r) => r.study)];
      const score = (a: typeof accs[number]) => a.account.pieces
        .map((p, i) => ({ id: `${a.account.handle}:${p.post.id}`,
          owner: a.account.handle,
          evidence: { files: [], stills: [] }, measures: { ...p.measures,
            judged: Object.fromEntries(Object.entries(
              a.account.dossiers![i]!.scores).map(([d, s]) =>
              [d, s.score])) as never } }))
        .filter((s) => s.measures.kind === "reel");
      const mine = score(accs[0]!);
      const others = accs.slice(1).map(score);
      for (const d of ["visual", "hook", "cover"] as const) {
        const want = Math.max(median(mine, d)?.value ?? -1,
          ...others.map((o) => topQuarter(o, d)?.value ?? -1));
        expect(rec.bars.bars.reel[d]?.value).toBe(want);
        expect(rec.bars.bars.reel[d]?.setBy).toMatch(/:/);
      }
    });
  it("holds the pieces for the gate to compare with", () => {
    expect(rec.bars.comparison.client).toHaveLength(30);
    expect(rec.bars.comparison.rivals).toHaveLength(5);
    for (const s of rec.bars.comparison.client) {
      expect(s.evidence.files.length).toBeGreaterThan(0);
      expect(s.evidence.stills.length).toBeGreaterThan(0);
    }
    expect(rec.bars.counts.carousel.client).toBe(0);
    expect(rec.bars.counts.carousel.rivals).toBeGreaterThan(0);
  });
});

describe("steps 7 and 8: the plan is moved by the study", () => {
  it("moves the mix towards what the client lacks", () => {
    const f = rec.plan.findings;
    expect(f.clientGaps).toEqual(expect.arrayContaining(["carousel"]));
    expect(rec.plan.mix).toEqual(planMix("three-a-week", f));
    expect(rec.plan.mix).not.toEqual(BASE_MIX["three-a-week"]);
    const need = (k: "reel" | "motion" | "carousel" | "picture") =>
      (f.rivalWeakness?.[k] ?? 0) + (f.clientGaps?.includes(k) ? 0.5 : 0);
    const kinds = ["reel", "motion", "carousel", "picture"] as const;
    const base = BASE_MIX["three-a-week"];
    const top = [...kinds].sort((x, y) => need(y) - need(x))[0]!;
    const least = [...kinds].sort((x, y) => need(x) - need(y))[0]!;
    expect(rec.plan.mix[top]).toBeGreaterThan(base[top]);
    expect(rec.plan.mix[least]).toBeLessThan(base[least]);
  });
  it("writes one piece for every post of the package", () => {
    expect(rec.plan.specs).toHaveLength(POSTS["three-a-week"]);
    const kinds = (k: string) => rec.plan.specs
      .filter((s) => s.kind === k).length;
    for (const k of ["reel", "motion", "carousel", "picture"] as const) {
      expect(kinds(k)).toBe(rec.plan.mix[k]);
    }
    expect(w.writer.calls).toBe(12);
  });
});

describe("steps 9 and 10: spec, cost, the cost beside the price", () => {
  it("specifies shots and takes for the planned pieces", () => {
    expect(rec.spec.pieces.map((p) => p.id))
      .toEqual(rec.plan.specs.map((s) => s.id));
    for (const p of rec.spec.pieces) {
      expect(p.takes).toHaveLength(p.shots.length);
      for (const t of p.takes) expect(t.attempts).toBeGreaterThan(0);
    }
    const reels = rec.plan.specs.filter((s) => s.kind === "reel");
    for (const s of reels) {
      const spec = rec.spec.pieces.find((p) => p.id === s.id)!;
      expect(spec.shots).toHaveLength(s.beats.length);
    }
  });
  it("covers each film with more generated seconds than the film "
    + "has: the edit gets its extra takes (4ez step 9)", () => {
    const sum = (n: number[]) => n.reduce((a, b) => a + b, 0);
    for (const p of rec.spec.pieces.filter((x) => x.takes.length)) {
      const film = sum(p.takes.map((t) => t.filmS));
      expect(film, p.id).toBeGreaterThan(0);
      expect(sum(p.takes.map((t) => t.generatedS)), p.id)
        .toBeGreaterThan(film);
      expect(sum(p.takes.map((t) => t.attempts)), p.id)
        .toBeGreaterThan(p.shots.length);
    }
  });
  it("costs the same pieces, at the network's size", () => {
    expect(rec.cost.pieces.map((p) => p.id))
      .toEqual(rec.plan.specs.map((s) => s.id));
    for (const p of rec.cost.pieces) {
      expect([p.width, p.height]).toEqual([1080, 1920]);
    }
  });
  it("shows each piece's cost and sets no price from it (4ml)", () => {
    for (const p of rec.cost.pieces) {
      const lines = p.lines.reduce((n, l) => n + l.aedMicros, 0);
      expect(p.costAedMicros).toBe(lines);
      expect(p).not.toHaveProperty("priceAed");
    }
    expect(rec.price).not.toHaveProperty("priceAed");
    expect(rec.price.costAedMicros).toBe(rec.cost.pieces
      .reduce((n, p) => n + p.costAedMicros, 0));
    expect(rec.price.text).toMatch(/AED \d+\.\d{2}$/);
  });
});

describe("the record", () => {
  it("lists every step, in order, as done", () => {
    expect(rec.steps.map((s) => s.step)).toEqual(["shop", "rivals",
      "study", "bars", "plan", "spec", "cost", "price"]);
    expect(rec.steps.every((s) => s.ok)).toBe(true);
  });
});
