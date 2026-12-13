// Nothing a client reads says how many agents or runs made it, what it
// cost the agency or the time the machines took (`LEDGER.md` 4bn); the
// host refuses it in a document the client reads and names the rule.
import { describe, expect, it } from "vitest";
import { said } from "./m2a-kit";
import { ask, recommendation, rig, signAll } from "./as1-kit";

async function submit(edit: (b: any) => void) {
  const r = await rig("50000.00");
  await signAll(r);
  const host = await r.run("account-manager", "agency-recommendation");
  return ask(await host.call("artifact_submit", recommendation(edit)));
}

describe("the recommendation says nothing of how it was made", () => {
  it("is accepted without such a statement", async () => {
    const a = await submit(() => undefined);
    expect(a.ok, a.message).toBe(true);
  });
  it("is refused when a line counts the agents that worked", async () => {
    const a = await submit((b) => {
      b.tiers[1].plan[0].reason = "Made by 72 agents over a day.";
    });
    expect(said(a)).toMatch(/states a count of agents or runs/);
  });
  it("is refused when it states what it cost the agency", async () => {
    const a = await submit((b) => {
      b.tiers[1].plan[0].reason = "It costs us AED 90 to make it.";
    });
    expect(said(a)).toMatch(/states the agency's own cost/);
  });
  it("is refused when it states the time the machines took", async () => {
    const a = await submit((b) => {
      b.tiers[1].plan[1].reason = "Machine time is nine minutes a film.";
    });
    expect(said(a)).toMatch(/states machine time/);
  });
  it("is refused when a field carries such a figure", async () => {
    const a = await submit((b) => { b.tiers[1].agentRuns = 31; });
    expect(a.ok).toBe(false);
  });
});
