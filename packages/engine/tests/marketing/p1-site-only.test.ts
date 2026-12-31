import { describe, expect, it } from "vitest";
import {
  marketingBriefAsks, marketingBriefReview, marketingNextSteps,
  marketingWaitsFor,
} from "../../src/marketing";
import { docOf, facts } from "./e4-kit";

/* A self-serve client who gave a website and nothing else. Scripted:
 * no model runs. */
const ASK = (what: string) => ({ notKnown: what });
const GOAL = "goalTargetCeilingLeadDefinition";
const SITE = "Dubai clinic site: lasers, skin, packages, WhatsApp button";

function brief(over: Record<string, unknown> = {}) {
  const body: Record<string, any> = {
    snapshot: { zone: ASK("licence copy"), licenceAuthority: ASK("licence"),
      tradeName: "Clinic" },
    people: { approver: ASK("who signs posts") },
    businessGoal: { quote: "more bookings" },
    [GOAL]: { metric: "bookings", baselineValue: ASK("booking log"),
      targetValue: ASK("owner's aim") },
    budget: { platformPayer: ASK("card or invoice"),
      mediaMonthly: ASK("budget") },
    customers: { sourceOfClaims: "observed" },
    competitors: [{ name: "Rival", evidence: "observed" }],
  };
  Object.assign(body, over);
  return body;
}
const read = (body: unknown, over: Record<string, unknown> = {}) =>
  marketingBriefReview({ body, stated: "",
    observed: SITE, ...over });

describe("a client with a website only", () => {
  it("is signed with its lines left out, asking nobody", () => {
    expect(read(brief())).toEqual({ ok: true });
    const out = marketingBriefAsks(brief()).map((f) => f.field);
    expect(out).toContain("snapshot.zone");
    expect(out).toContain("budget.platformPayer");
  });
});

describe("the faults for which a brief is returned", () => {
  const faults = (r: ReturnType<typeof read>) => r.ok ? []
    : r.faults.map((f) => `${f.code}:${f.field}`);

  it("a value stated with no source", () => {
    const b = brief({ budget: { mediaMonthly: "12000.00",
      platformPayer: ASK("card") } });
    expect(faults(read(b, { stated: "" })))
      .toContain("unsourced-value:budget.mediaMonthly");
    expect(read(b, { stated: "Our budget is AED 12,000 a month" }).ok)
      .toBe(true);
  });
  it("an observation written as the client's word", () => {
    const b = brief({ customers: { sourceOfClaims: "stated" } });
    expect(faults(read(b))).toContain(
      "observed-as-stated:customers.sourceOfClaims");
    expect(read(b, { stated: "We serve women 25 to 45" }).ok).toBe(true);
  });
  it("a line left out that the intake already answers", () => {
    expect(faults(read(brief(), { stated: "We are on the mainland" })))
      .toContain("already-answered:snapshot.zone");
  });
});

describe("what waits for the answer and what does not", () => {
  const unknown = ["snapshot.zone", `${GOAL}.baselineValue`,
    `${GOAL}.targetValue`, "budget.platformPayer"];
  const have = (more: ReturnType<typeof docOf>[] = []) => [
    docOf("client-brief", { status: "signed-off", clientApproved: true }),
    ...more];
  const next = (more: ReturnType<typeof docOf>[], u: string[]) => {
    const r = marketingNextSteps(have(more), facts({ briefUnknown: u }));
    if (!r.ok) throw new Error(r.message);
    return r;
  };
  const later = [
    docOf("access-checklist", { status: "signed-off" }),
    docOf("marketing-strategy", { status: "signed-off" })];

  it("opens the access checklist and the website assessment", () => {
    const starts = next([], unknown).steps.filter((s) =>
      s.kind === "start").map((s) => s.artifact);
    expect(starts).toContain("access-checklist");
    expect(starts.filter((a) => a.startsWith("assessment-")))
      .toEqual(["assessment-website"]);
  });

  it("holds the measurement plan, naming its fields", () => {
    const r = next(later, unknown);
    expect(r.steps.some((s) => s.artifact === "measurement-plan"
      && s.kind === "start")).toBe(false);
    const held = r.blocked.find((b) => b.artifact === "measurement-plan");
    expect(held?.fields).toEqual([`${GOAL}.baselineValue`,
      `${GOAL}.targetValue`]);
    expect(held?.why).toContain(`${GOAL}.baselineValue`);
  });

  it("opens it once version 2 of the brief is complete", () => {
    const r = next(later, []);
    expect(r.steps.some((s) => s.artifact === "measurement-plan"
      && s.kind === "start")).toBe(true);
    expect(r.blocked.some((b) => b.artifact === "measurement-plan"
      && b.fields !== undefined)).toBe(false);
    expect(marketingWaitsFor("measurement-plan", [])).toEqual([]);
  });
});
