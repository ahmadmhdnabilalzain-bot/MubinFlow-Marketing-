// LEDGER 4xx: a faulty field goes back alone, with its rule, its limit
// and a safe length; up to three repairs per field; a field still failing
// then goes to the seat's manager, who writes it. A dropped member is
// replaced once by a fresh member of the same seat before the council is
// held.
import { describe, expect, it } from "vitest";
import { marketingRunCouncil } from "../../src/marketing";
import { input, member, resetJudge, three } from "./council-kit";

const seeded = () => { let n = 0; return () => ((n += 1) * 0.37) % 1; };
type M = ReturnType<typeof member>;
/** Past the runaway guard: the only length still refused (4za). */
const LONG = "x".repeat(100_001);

/** The seat's first draft answer has a runaway layout line;
 * its field answers come from `fix` (a path to a new value, by try). */
function sloppy(m: M, fix: (n: number) => string, seen: string[]): M {
  let drafts = 0; let fields = 0;
  return { ...m, async ask(a) {
    if (a.phase === "draft" && a.prompt.includes("FIELD REPAIR")) {
      seen.push(a.prompt);
      fields += 1;
      return { text: JSON.stringify({ "concepts.0.layout.1": fix(fields) }),
        costUsd: 0.01 };
    }
    const got = await m.ask(a);
    if (a.phase !== "draft") return got;
    drafts += 1;
    if (drafts > 1) return got;
    const doc = JSON.parse(got.text);
    doc.concepts[0].layout[1] = LONG;
    return { ...got, text: JSON.stringify(doc) };
  } };
}

describe("field-level repair", () => {
  it("sends back only the field, with its limit and a safe length",
    async () => {
      resetJudge();
      const seen: string[] = [];
      const [a, b, c] = three();
      const r = await marketingRunCouncil(input, [sloppy(a!, () =>
        "Short line", seen), b!, c!], { rng: seeded(), repair: true });
      expect(r.status).toBe("accepted");
      expect(seen).toHaveLength(1);
      expect(seen[0]).toContain("concepts.0.layout.1");
      expect(seen[0]).toContain("limit 100000");
      expect(seen[0]).toContain("at most 70000");
      expect(seen[0]).not.toContain("Strategy statement number 1");
      expect(r.repairs?.[0]).toMatchObject({ phase: "draft", fixed: true });
      expect(r.seats.every((s) => s.failures.length === 0)).toBe(true);
    });
  it("allows three repairs of a field, then the manager writes it",
    async () => {
      resetJudge();
      const seen: string[] = [];
      const [a, b, c, d] = [...three(), member("delta",
        { vendor: "openai" })];
      const r = await marketingRunCouncil(input, [sloppy(a!, () => LONG,
        seen), b!, c!, d!], { rng: seeded(), repair: true });
      expect(seen).toHaveLength(3);
      const seat = r.seats.find((s) => s.id === a!.id)!;
      expect(seat.failures).toHaveLength(0);
      expect(r.status).toBe("accepted");
    });
  it("a field fixed on the third try stands", async () => {
    resetJudge();
    const seen: string[] = [];
    const [a, b, c] = three();
    const r = await marketingRunCouncil(input, [sloppy(a!, (n) =>
      (n < 3 ? LONG : "Fine"), seen), b!, c!], { rng: seeded(),
    repair: true });
    expect(seen).toHaveLength(3);
    expect(r.status).toBe("accepted");
  });
});

describe("a dropped member is replaced once", () => {
  it("by a fresh member of the same seat", async () => {
    resetJudge();
    const [a, b, c] = three();
    const fresh = a!;
    const broken: M = { ...a!, ask: async () => ({ text: "not json",
      costUsd: 0.01 }), renew: () => fresh } as M;
    const r = await marketingRunCouncil(input, [broken, b!, c!],
      { rng: seeded(), repair: true });
    expect(r.status).toBe("accepted");
    expect(r.repairs?.some((x) => /replaced/.test(x.problem))).toBe(true);
    expect(r.seats.find((s) => s.id === a!.id)!.failures).toHaveLength(0);
  });
  it("only once", async () => {
    resetJudge();
    const [a, b, c] = three();
    const bad = (): M => ({ ...a!, ask: async () => ({ text: "not json",
      costUsd: 0.01 }), renew: bad } as M);
    const r = await marketingRunCouncil(input, [bad(), b!, c!],
      { rng: seeded(), repair: true });
    expect(r.status).toBe("held");
  });
});
