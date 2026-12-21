// LEDGER 4xe: on an order the owner judges, the council asks no judge of
// distinctness and holds no blind bench; the record says so and is
// accepted without them. An ordinary run still has both.
import { describe, expect, it } from "vitest";
import { MarketingCouncilRun } from "@payroll/contract";
import { marketingRunCouncil } from "../../src/marketing";
import { input, member, resetJudge, three } from "./council-kit";

const seeded = () => { let n = 0; return () => ((n += 1) * 0.37) % 1; };
const spy = (phases: string[]) => three().map((m) => ({ ...m,
  async ask(a: Parameters<typeof m.ask>[0]) {
    phases.push(a.phase);
    return m.ask(a);
  } }));

describe("a council the owner judges", () => {
  it("asks no distinctness judge and no bench", async () => {
    resetJudge();
    const phases: string[] = [];
    const r = await marketingRunCouncil(input, spy(phases),
      { rng: seeded(), repair: true, ownerJudged: true });
    expect(r.status).toBe("accepted");
    expect(phases).not.toContain("distinct");
    expect(phases).not.toContain("bench");
    expect(r.ownerJudged).toBe(true);
    expect(r.bench).toBeUndefined();
    expect(MarketingCouncilRun.safeParse(r).success).toBe(true);
  });
  it("an ordinary council still has both", async () => {
    resetJudge();
    const phases: string[] = [];
    const r = await marketingRunCouncil(input, spy(phases),
      { rng: seeded(), repair: true });
    expect(phases).toContain("distinct");
    expect(phases).toContain("bench");
    expect(r.ownerJudged).toBeUndefined();
  });
});
void member;
