// LEDGER 4xe, lead's call (b): a draft the ambition door refuses gets one
// repair pass with the exact refused sentence, before it counts as a
// member failure. No gate is loosened; a second refusal is a failure.
import { describe, expect, it } from "vitest";
import { marketingRunCouncil } from "../../src/marketing";
import { input, member, resetJudge, three } from "./council-kit";

const seeded = () => { let n = 0; return () => ((n += 1) * 0.37) % 1; };
type M = ReturnType<typeof member>;
const SENTENCE = "the six others show only a name and Coming soon";
const breach = () => new Error("rule breach by marketing-strategist: "
  + "copyAmbitionFaults: ambition: the copy frames the work as small "
  + `("only a name"); the sentence: "${SENTENCE}"`);
/** The first draft ask is refused by the door; `times` refusals in all. */
const refused = (m: M, times: number, seen: string[]): M => {
  let n = 0;
  return { ...m, async ask(a) {
    if (a.phase === "draft") {
      seen.push(a.prompt);
      n += 1;
      if (n <= times) throw breach();
    }
    return m.ask(a);
  } };
};

describe("a draft the door refuses", () => {
  it("is asked again once, with the refused sentence", async () => {
    resetJudge();
    const seen: string[] = [];
    const [a, b, c] = three();
    const r = await marketingRunCouncil(input, [refused(a!, 1, seen), b!,
      c!], { rng: seeded(), repair: true });
    expect(r.status).toBe("accepted");
    expect(seen).toHaveLength(2);
    expect(seen[0]).not.toContain("REPAIR");
    expect(seen[1]).toContain("REPAIR");
    expect(seen[1]).toContain(SENTENCE);
    expect(r.repairs?.[0]).toMatchObject({ phase: "draft", fixed: true });
    expect(r.seats.every((s) => s.failures.length === 0)).toBe(true);
  });
  it("a second refusal is the member's failure, as before", async () => {
    resetJudge();
    const seen: string[] = [];
    const [a, b, c, d] = [...three(), member("delta",
      { vendor: "openai" })];
    const r = await marketingRunCouncil(input, [refused(a!, 2, seen),
      b!, c!, d!], { rng: seeded(), repair: true });
    expect(seen).toHaveLength(2);
    const seat = r.seats.find((s) => s.id === a!.id)!;
    expect(seat.failures).toHaveLength(1);
    expect(seat.failures[0]!.why).toContain("rule breach");
    expect(r.repairs?.[0]).toMatchObject({ fixed: false });
  });
  it("with repair off a refusal is a failure at once", async () => {
    resetJudge();
    const seen: string[] = [];
    const [a, b, c, d] = [...three(), member("delta",
      { vendor: "openai" })];
    await marketingRunCouncil(input, [refused(a!, 1, seen), b!, c!, d!],
      { rng: seeded(), repair: false });
    expect(seen).toHaveLength(1);
  });
});

describe("the repair note", () => {
  it("names a safe length for a too-long field", async () => {
    const { repairNote } = await import("../../src/marketing/services/"
      + "council-repair");
    const n = repairNote("the answer is not the asked shape: concepts.0."
      + "layout.1 Too big: expected string to have <=80 characters");
    expect(n).toContain("at most 56");
    expect(repairNote("did not read x")).not.toContain("aim for");
  });
});
