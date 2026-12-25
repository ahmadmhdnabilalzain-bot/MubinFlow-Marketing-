// The floor gate's judge (LEDGER 4mg, 4mw): blind, in an order a caller
// can fix, ours against three floor sites; code compares and decides:
// at least the best floor score on every point, and noticeably above the
// best on aesthetics, usability and originality.
import { describe, expect, it } from "vitest";
import { MARKETING_FLOOR_ABSENT_MAX, MARKETING_FLOOR_MARGIN,
  MarketingFloorVerdict } from "@payroll/contract";
import {
  marketingFloorJudge, marketingFloorPick,
  type MarketingFloorCapture, type MarketingFloorJudgeDeps,
} from "../../src/marketing";

const enc = new TextEncoder();
const cap = (who: string, lcp: number | null = 1000):
  MarketingFloorCapture => ({ files: [
  { name: "desktop.png", bytes: enc.encode(who) },
  { name: "phone.png", bytes: enc.encode(who) },
  { name: "film.mp4", bytes: enc.encode(who) }],
measures: lcp === null ? null : { lcpMs: lcp, loadMs: 2000 } });

type Table = Record<string, Record<string, unknown>>;
const at = (n: number) => ({ type: n, colour: n, layout: n,
  navigation: n, imagery: n, motion: n, interaction: n, clarity: n,
  phone: n });

/** A judge that reads whose each letter is from the bytes it was sent,
 * as a real judge could not, and scores from `table`; `seen` keeps what
 * it was shown. */
function judgeOf(table: Table, seen: { names: string[]; task: string }[] = [],
  extra: Record<string, unknown> = {}): MarketingFloorJudgeDeps["judge"] {
  return async ({ task, files }) => {
    seen.push({ names: files.map((f) => f.name), task });
    const out: Record<string, unknown> = {};
    const reskin: Record<string, unknown> = {};
    for (const f of files) {
      const who = new TextDecoder().decode(f.bytes);
      const row = table[who] ?? at(5);
      out[f.name[0] as string] = { originality:
        typeof row["type"] === "number" ? row["type"] : 5, ...row,
        ...extra };
      if (who !== "ours") reskin[f.name[0] as string] = { yes: false };
    }
    out["reskin"] = reskin;
    return { text: JSON.stringify({ ...out,
        words: "B is flatter." }), costUsd: 0.25,
      model: "gemini-test" };
  };
}

const keep = <T>(a: T[]) => a;
const flip = <T>(a: T[]) => [...a].reverse();
type Deps = MarketingFloorJudgeDeps;
const deps = (table: Table, shuffle = keep as Deps["shuffle"],
  seen: { names: string[]; task: string }[] = []): Deps => ({
  capture: async (url) => cap(url), shuffle,
  judge: judgeOf(table, seen), now: () => "2026-12-17T09:00:00.000Z" });
const run = (d: MarketingFloorJudgeDeps, o: Partial<{ round: number;
  kind: "pictures" | "page"; sector: string; subject: string;
  ours: MarketingFloorCapture }> = {}) => marketingFloorJudge(d,
  { job: "INT-floor", kind: "page", subject: "v1", round: 1,
    sector: "software", ours: cap("ours"), ...o });

const SITES = marketingFloorPick("software", keep).map((s) => s.url);
const floorAt = (...n: number[]) => Object.fromEntries(SITES.map((u, i) =>
  [u, at(n[i] ?? 6)]));

describe("ours noticeably above the best floor site (LEDGER 4mw)", () => {
  it("is refused when it falls below the best on one point, naming it "
    + "with ours and the best", async () => {
    const v = await run(deps({ ...floorAt(6, 7, 8),
      ours: { ...at(9), layout: 5 } }));
    expect(v.falls).toContainEqual({ criterion: "layout", ours: 5,
      floor: 8 });
    expect(v.outcome).toBe("back");
  });
  it("is refused when it only equals the best floor site", async () => {
    // Speed is measured, the same for all four, so usability is 8.4 for
    // ours and for the best site.
    const v = await run(deps({ ...floorAt(6, 7, 8), ours: at(8) }));
    expect(v.falls).toEqual([
      { criterion: "aesthetics", ours: 8, floor: 9 },
      { criterion: "usability", ours: 8.4, floor: 9.4 },
      { criterion: "originality", ours: 8, floor: 9 }]);
    expect(v.outcome).toBe("back");
  });
  it("passes when one point above the best on all three and not below "
    + "on any point", async () => {
    const v = await run(deps({ ...floorAt(6, 7, 8), ours: at(10) }));
    expect(v.falls).toEqual([]);
    expect(v.summary.ours).toEqual({ aesthetics: 10, usability: 10,
      originality: 10 });
    expect(v.summary.best).toEqual({ aesthetics: 8, usability: 8.4,
      originality: 8 });
    expect(v.outcome).toBe("pass");
  });
  it("is refused when one summary is below the best plus the margin",
    async () => {
      const t = { ...floorAt(6, 7, 8), ours: at(10) };
      const d = deps(t);
      const base = judgeOf(t);
      d.judge = async (x) => {
        const r = await base(x);
        const o = JSON.parse(r.text) as Record<string, Record<string,
          unknown>>;
        for (const f of x.files) {
          if (new TextDecoder().decode(f.bytes) === "ours") {
            o[f.name[0] as string]!["originality"] = 8;
          }
        }
        return { ...r, text: JSON.stringify(o) };
      };
      const v = await run(d);
      expect(v.falls).toEqual([{ criterion: "originality", ours: 8,
        floor: 9 }]);
    });
  it("is held for the operator after the two returns", async () => {
    const v = await run(deps({ ...floorAt(6, 7, 8), ours: at(2) }),
      { round: 3 });
    expect(v.outcome).toBe("held");
  });
  it("asks a judge with no sentence twice, then stops", async () => {
    const d = deps({ ...floorAt(6, 7, 8), ours: at(5) });
    const spoke = d.judge;
    let calls = 0;
    d.judge = async (x) => {
      calls += 1;
      const r = await spoke(x);
      const { words: _w, ...said } = JSON.parse(r.text);
      return { ...r, text: JSON.stringify(said) };
    };
    await expect(run(d)).rejects.toThrow("floor judge: no words");
    expect(calls).toBe(2);
  });
  it("records the judge seat's model and cost", async () => {
    const v = await run(deps({ ...floorAt(6, 7, 8), ours: at(9) }));
    expect(v.judge).toBe("gemini-test");
    expect(v.costUsd).toBe(0.25);
  });
  it("takes the margin from org/floor-margin.json", () => {
    expect(MARKETING_FLOOR_MARGIN).toBe(1);
  });
});

describe("a missing originality score is a slip", () => {
  it("is asked again once, then the judgement stops", async () => {
    const t = { ...floorAt(6, 7, 8), ours: at(9) };
    const calls: string[] = [];
    const strip = (j: MarketingFloorJudgeDeps["judge"]):
      MarketingFloorJudgeDeps["judge"] => async (x) => {
      calls.push(x.task);
      const r = await j(x);
      const o = JSON.parse(r.text) as Record<string, Record<string,
        unknown>>;
      delete o["A"]?.["originality"];
      return { ...r, text: JSON.stringify(o) };
    };
    const d = deps(t);
    d.judge = strip(judgeOf(t));
    await expect(run(d)).rejects.toThrow("A.originality");
    expect(calls).toHaveLength(2);
    expect(calls[0]).toContain('"originality"');
  });
});

describe("the judge sees four, blind, in an order a caller fixes", () => {
  it("uses the injected order, and the verdict follows whoever is where",
    async () => {
      const table = { ...floorAt(6, 7, 8), ours: { ...at(9), type: 3 } };
      const a = await run(deps(table, keep));
      const b = await run(deps(table, <T>(x: T[]) =>
        x.length === 4 ? flip(x) : x));
      expect(a.shown).not.toEqual(b.shown);
      expect([...a.shown].sort()).toEqual([...b.shown].sort());
      expect(a.falls).toEqual(b.falls);
      expect(a.falls[0]?.criterion).toBe("type");
    });
  it("names nothing: no file, no letter and no task says whose", async () => {
    const seen: { names: string[]; task: string }[] = [];
    await run(deps({ ...floorAt(), ours: at(9) }, flip, seen));
    const all = JSON.stringify(seen);
    expect(all).not.toMatch(/\bours\b/);
    for (const w of ["linear", "raycast", "cal.com", "http"]) {
      expect(all.toLowerCase()).not.toContain(w);
    }
    expect(seen[0]?.names).toHaveLength(12);
  });
  it("keeps the same four whatever the order, three of the sector's",
    () => {
      expect(marketingFloorPick("law", flip)).toHaveLength(3);
      expect(new Set(marketingFloorPick("law", keep).map((s) => s.sector)))
        .toEqual(new Set(["law"]));
    });
  it("tops up from the rest of the set where a sector has fewer than three",
    () => {
      const p = marketingFloorPick("property", keep);
      expect(p).toHaveLength(3);
      expect(new Set(p.map((s) => s.url)).size).toBe(3);
      expect(p.filter((s) => s.sector === "property")).toHaveLength(2);
    });
});

describe("a floor site that cannot be captured", () => {
  it("is replaced by the next, and the verdict says so", async () => {
    const d = deps({ ...floorAt(6, 7, 8), ours: at(9) });
    const bad = SITES[0] as string;
    d.capture = async (url) => {
      if (url === bad) throw new Error("capture: refused: too heavy");
      return cap(url);
    };
    const v = await run(d);
    expect(v.floor.map((f) => f.url)).not.toContain(bad);
    expect(v.floor).toHaveLength(3);
    expect(v.notes.join(" ")).toContain(`${bad} was not captured`);
  });
  it("stops the judgement when fewer than three can be captured",
    async () => {
      const d = deps({});
      let n = 0;
      d.capture = async (url) => {
        if (n++ > 1) throw new Error("capture: failed");
        return cap(url);
      };
      await expect(run(d)).rejects.toThrow("fewer than three");
    });
});

describe("speed and motion", () => {
  it("takes speed from the capture's measures, never from the model",
    async () => {
      const d = deps({ ...floorAt(), ours: at(9) });
      d.judge = judgeOf({ ...floorAt(), ours: at(9) }, [], { speed: 0 });
      const slow: MarketingFloorCapture = { ...cap("ours", 6000) };
      const v = await run(d, { ours: slow });
      expect(v.ours.speed).toBe(0);
      expect(v.floor[0]?.scores.speed).toBe(10);
    });
  it("refuses a page whose capture has no measures", async () => {
    await expect(run(deps({ ...floorAt(), ours: at(9) }),
      { ours: cap("ours", null) })).rejects.toThrow("no score for speed");
  });
  it("judges a still picture on what it can show (4mi)", async () => {
    const still = { files: [{ name: "page.png", bytes: enc.encode("ours") }] };
    const v = await run(deps({ ...floorAt(6, 7, 8), ours: at(9) }),
      { kind: "pictures", subject: "concept-1", ours: still });
    expect(v.ours.motion).toBeNull();
    expect(v.ours.speed).toBeNull();
    expect(v.skipped).toEqual(["motion", "interaction", "speed",
      "phone"]);
    expect(v.outcome).toBe("pass");
  });
});

describe("a bad answer is refused loudly", () => {
  it("when a letter has no scores", async () => {
    const d = deps({});
    const a = { ...at(5), originality: 5 };
    d.judge = async () => ({ text: JSON.stringify({ A: a, B: a,
      words: "B is flatter." }),
      costUsd: 0.1, model: "gemini-test" });
    await expect(run(d)).rejects.toThrow("C.type");
  });
  it("when a score is not 0 to 10", async () => {
    const d = deps({});
    d.judge = judgeOf({}, [], { type: 11 });
    await expect(run(d)).rejects.toThrow("not 0 to 10");
  });
});

describe("the ten points (LEDGER 4mi)", () => {
  it("asks about all ten, and the speed from the measures only", async () => {
    const seen: { names: string[]; task: string }[] = [];
    await run(deps({ ...floorAt(), ours: at(9) }, keep, seen));
    for (const w of ["type", "colour", "layout", "navigation", "imagery",
      "motion", "interaction", "clarity", "phone"]) {
      expect(seen[0]?.task).toContain(`"${w}": n or null`);
    }
    expect(seen[0]?.task).not.toContain('"speed"');
  });
  it("scores a built page on all ten", async () => {
    const v = await run(deps({ ...floorAt(), ours: at(9) }));
    expect(Object.values(v.ours).every((x) => x !== null)).toBe(true);
    expect(Object.keys(v.ours)).toHaveLength(10);
  });
  it("refuses a page whose phone is null with no reason", async () => {
    const d = deps({ ...floorAt(), ours: { ...at(9), phone: null } });
    await expect(run(d)).rejects.toThrow("null for phone with no reason");
  });
  it("refuses a picture the judge gave no colour", async () => {
    const t = { ...floorAt(), ours: { ...at(9), colour: null,
      absent: { colour: "none" } } };
    await expect(run(deps(t), { kind: "pictures", subject: "c1",
      ours: STILL })).rejects.toThrow("every picture and page has them");
  });
  it("lets a picture with no menu drawn go without navigation", async () => {
    const t = { ...floorAt(), ours: { ...at(9), navigation: null } };
    const v = await run(deps(t), { kind: "pictures", subject: "c1",
      ours: { files: [{ name: "page.png", bytes: enc.encode("ours") }] } });
    expect(v.skipped).toContain("navigation");
  });
  it("holds a page below the best on any one of the ten", async () => {
    const t = { ...floorAt(6, 7, 8), ours: { ...at(10), interaction: 5 } };
    const v = await run(deps(t));
    expect(v.falls[0]).toEqual({ criterion: "interaction", ours: 5,
      floor: 8 });
    expect(v.falls.map((f) => f.criterion)).toEqual(["interaction",
      "usability"]);
  });
});

const STILL = { files: [{ name: "page.png", bytes: enc.encode("ours") }] };
const noWords = { ...at(9), type: null, originality: 9,
  absent: { type: "no words in the picture" } };
const pic = (t: Table, seen: { names: string[]; task: string }[] = []) =>
  run(deps(t, keep, seen), { kind: "pictures", subject: "c1",
    ours: STILL });

describe("a null for ours needs a reason it is absent (LEDGER 4mw)", () => {
  it("is accepted with a reason, compared and written", async () => {
    const v = await pic({ ...floorAt(6, 7, 8), ours: noWords });
    expect(v.ours.type).toBeNull();
    expect(v.absent).toEqual({ type: "no words in the picture" });
    expect(v.skipped).toContain("type");
    expect(v.best.type).toBeNull();
    expect(v.falls.map((f) => f.criterion)).not.toContain("type");
    expect(v.outcome).toBe("pass");
    expect(MarketingFloorVerdict.safeParse(v).success).toBe(true);
  });
  it("leaves the null out of the summaries", async () => {
    const v = await pic({ ...floorAt(6, 7, 8), ours: noWords });
    // aesthetics of ours: colour, layout, imagery = 9; no type.
    expect(v.summary.ours.aesthetics).toBe(9);
  });
  it("is a slip without a reason: asked again once, then repaired",
    async () => {
      const t = { ...floorAt(6, 7, 8), ours: noWords };
      const bare = { ...t, ours: { ...noWords, absent: undefined } };
      const calls: string[] = [];
      const d = deps(t);
      d.judge = async (x) => {
        calls.push(x.task);
        return judgeOf(calls.length === 1 ? bare : t)(x);
      };
      const v = await run(d, { kind: "pictures", subject: "c1",
        ours: STILL });
      expect(calls).toHaveLength(2);
      expect(calls[1]).toContain("null for type with no reason");
      expect(v.absent).toEqual({ type: "no words in the picture" });
    });
  it("stops after the one repair when the reason is still missing",
    async () => {
      const t = { ...floorAt(), ours: { ...noWords, absent: undefined } };
      await expect(pic(t)).rejects.toThrow("with no reason");
    });
  it("refuses more nulls than the limit", async () => {
    const many = { ...at(9), type: null, imagery: null, clarity: null,
      navigation: null, absent: { type: "a", imagery: "b", clarity: "c",
        navigation: "d" } };
    await expect(run(deps({ ...floorAt(), ours: many }))).rejects
      .toThrow(`at most ${MARKETING_FLOOR_ABSENT_MAX} points`);
  });
  it("allows as many nulls as the limit", async () => {
    const three = { ...at(9), type: null, motion: null, phone: null,
      absent: { type: "a", motion: "b", phone: "c" } };
    const v = await run(deps({ ...floorAt(), ours: three }));
    expect(Object.keys(v.absent ?? {})).toHaveLength(3);
  });
  it("refuses a null layout even with a reason", async () => {
    const t = { ...floorAt(), ours: { ...at(9), layout: null,
      absent: { layout: "no layout" } } };
    await expect(pic(t)).rejects.toThrow("layout");
  });
  it("asks for the reasons in the task", async () => {
    const seen: { names: string[]; task: string }[] = [];
    await pic({ ...floorAt(), ours: at(9) }, seen);
    expect(seen[0]?.task).toContain('"absent"');
  });
});
