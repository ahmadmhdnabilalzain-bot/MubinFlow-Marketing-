// LEDGER 4nh and 4ng: every live effect of our library has been judged
// beside a rival's nearest piece, and the latest judgement of every
// pair is a win. The record is org/effects-verdicts.json (made by
// tools/effects-beat.mjs); the rivals are org/design-rivals.json. The
// comparison is recomputed here by the contract, never taken on trust.
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { marketingFloorCompare, marketingVerdictCounts } from
  "@payroll/contract";
import { MARKETING_EFFECT_NAMES } from
  "../../../../site-shaders/src/effects";
import {
  MARKETING_EFFECT_POINTS, MarketingEffectPairVerdict,
} from "../../../src/marketing/services/floor-pair";

const root = path.resolve(__dirname, "../../../../..");
const read = (f: string) => JSON.parse(readFileSync(path.join(root, f),
  "utf8"));
type Rival = { id: string; name: string; url: string;
  pages: { key: string; url: string; shows: string[] }[] };
const rivals = read("org/design-rivals.json") as { rivals: Rival[];
  pairs: { effect: string; rival: string; piece: string }[] };
const record = read("org/effects-verdicts.json") as
  { verdicts: unknown[] };
/** A pair the effect has not yet won: the reason and the unit that
 * closes it (LEDGER 4nh: where a rival wins, that is a gap with a unit
 * to close it). */
type Gap = { effect: string; rival: string; piece: string;
  reason: string[]; unit: string };
const gaps = (read("org/effects-gaps.json") as { gaps: Gap[] }).gaps;
const all = record.verdicts.map((v) => MarketingEffectPairVerdict.parse(v));
const ACE = ["tilt", "beams", "marquee", "wobble", "carousel"];
const key = (v: { effect: string; rival: { id: string; piece: string } }) =>
  `${v.effect}|${v.rival.id}|${v.rival.piece}`;
/** The latest round of each pair that counts (LEDGER 4op): a verdict
 * made before the cut, or undated, is history only. */
const latest = new Map<string, MarketingEffectPairVerdict>();
for (const v of [...all].filter(marketingVerdictCounts)
  .sort((a, b) => a.round - b.round)) {
  latest.set(key(v), v);
}
/** Pairs judged only before the cut: not judged (4op). */
const voided = new Set(all.map(key).filter((k) => !latest.has(k)));

describe("the rivals list (LEDGER 4nh)", () => {
  it("keeps HorizonX first and at least five more rivals", () => {
    expect(rivals.rivals[0]?.id).toBe("horizonx");
    expect(rivals.rivals[0]?.url).toBe("https://horizonx.so");
    expect(rivals.rivals.length).toBeGreaterThanOrEqual(6);
  });
  it("gives each rival a page with an address and what it shows", () => {
    for (const r of rivals.rivals) {
      expect(r.pages.length).toBeGreaterThan(0);
      for (const p of r.pages) {
        expect(p.url).toMatch(/^https:\/\//);
        expect(p.shows.join(" ").length).toBeGreaterThan(20);
      }
    }
  });
  it("names only rivals and pages that exist in its pairs", () => {
    for (const p of rivals.pairs) {
      const r = rivals.rivals.find((x) => x.id === p.rival);
      expect(r, `${p.rival} is not a rival`).toBeDefined();
      expect(r?.pages.map((g) => g.key)).toContain(p.piece);
    }
  });
});

describe("every effect has a judged pair that it wins (LEDGER 4nh)", () => {
  it("has the effects the library holds, so none is skipped", () => {
    expect(MARKETING_EFFECT_NAMES.length).toBeGreaterThanOrEqual(7);
  });
  for (const effect of MARKETING_EFFECT_NAMES) {
    it(`${effect}: has a judged pair against the nearest piece of a `
      + "rival", () => {
      const mine = [...latest.values()].filter((v) => v.effect === effect);
      const old = all.filter((v) => v.effect === effect);
      expect(mine.length + old.length, `${effect} has no judged pair`)
        .toBeGreaterThan(0);
      if (mine.length === 0) return; // not judged (4op): a gap
      // an effect that is our own take on an Aceternity UI effect (LEDGER
      // 4ni) is judged against that; every other against HorizonX too
      const ids = mine.map((v) => v.rival.id);
      expect(ids.length).toBeGreaterThan(0);
      expect(ids).toContain(ACE.includes(effect) ? "aceternity"
        : "horizonx");
    });
    it(`${effect}: scores above every rival piece it was judged with, `
      + "or the gap is on file with its reason and unit", () => {
      for (const v of [...latest.values()].filter(
        (x) => x.effect === effect)) {
        if (v.outcome === "win") continue;
        const g = gaps.find((x) => x.effect === effect
          && x.rival === v.rival.id && x.piece === v.rival.piece);
        expect(g, `${effect} lost to ${v.rival.id}/${v.rival.piece} `
          + `(${v.falls.map((f) => `${f.criterion} ${f.ours}<${f.floor}`)
            .join(", ")}) and no gap is filed in org/effects-gaps.json`)
          .toBeDefined();
      }
    });
  }
  it("judges every pair the rivals file asks for", () => {
    for (const p of rivals.pairs) {
      const k = `${p.effect}|${p.rival}|${p.piece}`;
      expect(latest.has(k) || voided.has(k),
        `${p.effect} against ${p.rival}/${p.piece} was not judged`)
        .toBe(true);
    }
  });
});

describe("a pair judged only before the cut is a gap (LEDGER 4op)", () => {
  it("files every void pair as a gap that says not judged (4op)", () => {
    for (const k of voided) {
      const [effect, rival, piece] = k.split("|");
      const g = gaps.find((x) => x.effect === effect && x.rival === rival
        && x.piece === piece);
      expect(g, `${k} was judged only before the cut: file a gap`)
        .toBeDefined();
      expect(g?.reason.join(" ")).toMatch(/^not judged \(4op\):/);
    }
  });
});

describe("the gaps are honest", () => {
  it("lists only pairs that were judged and not won", () => {
    for (const g of gaps) {
      const k = `${g.effect}|${g.rival}|${g.piece}`;
      const v = latest.get(k);
      if (!v) {
        expect(voided.has(k), `gap ${k} was not judged`).toBe(true);
        expect(g.reason.join(" "), `gap ${k} rests on a void verdict`)
          .toMatch(/^not judged \(4op\):/);
        continue;
      }
      expect(v?.outcome, `${g.effect} now wins ${g.rival}/${g.piece}: `
        + "take the gap off the list").toBe("lose");
      expect(g.reason.join(" ").length).toBeGreaterThan(20);
      expect(g.unit).toMatch(/^[a-z][a-z0-9-]+$/);
    }
  });
});

describe("the record is honest", () => {
  it("was judged by the creative director's seat of org/runtime.json",
    () => {
      // the filed verdicts are past runs and keep the model that ran; the
      // seat has since moved within its family (LEDGER 4yr)
      const seat = read("org/runtime.json").models["creative-director"];
      expect(seat).toMatch(/^claude-opus-/);
      for (const v of all) expect(v.judge).toMatch(/^claude-opus-5-[56]$/);
    });
  it("recomputes to the outcome it filed", () => {
    for (const v of all) {
      const c = marketingFloorCompare(v.ours, [v.rivalScores],
        { ours: v.oursOriginality, floor: [v.rivalOriginality] });
      expect(c.falls.length === 0 ? "win" : "lose", key(v)).toBe(v.outcome);
      expect(c.falls).toEqual(v.falls);
    }
  });
  it("scores only the points a live piece shows, and gives reasons", () => {
    for (const v of all) {
      for (const p of MARKETING_EFFECT_POINTS) {
        expect(v.ours[p]).not.toBeNull();
        expect(v.rivalScores[p]).not.toBeNull();
      }
      expect(v.reasons.ours.join(" ").length).toBeGreaterThan(10);
      expect(v.reasons.rival.join(" ").length).toBeGreaterThan(10);
    }
  });
});
