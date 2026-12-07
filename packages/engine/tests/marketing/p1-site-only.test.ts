import { describe, expect, it } from "vitest";
import {
  marketingBriefReview, marketingBriefStanding, marketingNextSteps,
  marketingQuestionsView, marketingUnassumed, marketingWaitsFor,
  marketingWhatWaits,
} from "../../src/marketing";
import { docOf, facts } from "./e4-kit";

/* A self-serve client who gave a website and nothing else. Scripted:
 * no model runs. */
const ASK = (what: string) => ({ notKnown: what, askedOf: "the owner" });
const GOAL = "goalTargetCeilingLeadDefinition";
const Q = (field: string) => ({ field, group: "money" as const,
  ask: "Please tell us.", why: "It sets the plan." });
const SITE = "Dubai clinic site: lasers, skin, packages, WhatsApp button";

function brief(over: Record<string, unknown> = {}, qs?: string[]) {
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
  const asked = qs ?? ["snapshot.zone", "snapshot.licenceAuthority",
    "people.approver", `${GOAL}.baselineValue`, `${GOAL}.targetValue`,
    "budget.platformPayer", "budget.mediaMonthly"];
  body["questionsForClient"] = { questions: asked.map(Q) };
  return body;
}
const read = (body: unknown, over: Record<string, unknown> = {}) =>
  marketingBriefReview({ cameBy: "self-serve", body, stated: "",
    observed: SITE, ...over });

describe("a self-serve client with a website only", () => {
  it("is signed as awaiting-client, with the fields asked", () => {
    const r = read(brief());
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.standing.standing).toBe("awaiting-client");
    const fields = r.standing.standing === "awaiting-client"
      ? r.standing.fields.map((f) => f.field) : [];
    expect(fields).toContain("snapshot.zone");
    expect(fields).toContain("budget.platformPayer");
    expect(fields).not.toContain("questionsForClient");
  });

  it("computes the standing, so a complete brief is complete", () => {
    expect(marketingBriefStanding({ a: { b: 1 } }))
      .toEqual({ standing: "complete" });
  });

  it("is never returned for an honest not known", () => {
    const r = read(brief());
    expect(r).toMatchObject({ ok: true });
  });

  it("names what waits for each question, from data", () => {
    const ids = ["measurement-plan", "paid-media-plan", "content-calendar",
      "campaign-build", "access-checklist"] as const;
    expect(marketingWhatWaits("budget.platformPayer", ids))
      .toEqual(["paid-media-plan", "campaign-build"]);
    expect(marketingWhatWaits("people.approver", ids))
      .toEqual(["content-calendar"]);
    expect(marketingWhatWaits("snapshot.zone", ids)).toEqual([]);
  });
});

describe("the faults for which a brief is returned", () => {
  const faults = (r: ReturnType<typeof read>) => r.ok ? []
    : r.faults.map((f) => `${f.code}:${f.field}`);

  it("a value stated with no source", () => {
    const b = brief({ budget: { mediaMonthly: "12000.00",
      platformPayer: ASK("card") } }, ["snapshot.zone",
      "snapshot.licenceAuthority", "people.approver",
      `${GOAL}.baselineValue`, `${GOAL}.targetValue`,
      "budget.platformPayer"]);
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
  it("a question the intake already answers", () => {
    const b = brief();
    expect(faults(read(b, { stated: "We are on the mainland" })))
      .toContain("already-answered:snapshot.zone");
  });
  it("a missing question", () => {
    const b = brief({}, ["snapshot.zone"]);
    expect(faults(read(b))).toContain("no-question:budget.mediaMonthly");
  });
  it("a question about what the brief already holds", () => {
    const b = brief({ snapshot: { zone: "mainland", tradeName: "C" } });
    const f = faults(read(b, { stated: "mainland" }));
    expect(f).toContain("question-without-gap:snapshot.zone");
  });
  it("a proposal client with a not known goal", () => {
    const r = read(brief(), { cameBy: "proposal" });
    expect(faults(r)).toContain(
      `proposal-not-known:${GOAL}.baselineValue`);
    expect(faults(r)).not.toContain("proposal-not-known:snapshot.zone");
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
    docOf("agency-recommendation", { status: "signed-off",
      clientApproved: true })];

  it("opens the access checklist and the nine assessments", () => {
    const starts = next([], unknown).steps.filter((s) =>
      s.kind === "start").map((s) => s.artifact);
    expect(starts).toContain("access-checklist");
    expect(starts.filter((a) => a.startsWith("assessment-"))).toHaveLength(9);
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

describe("the recommendation states what it assumed", () => {
  it("asks for an assumption at each field the brief leaves open", () => {
    const b = brief();
    expect(marketingUnassumed(b, [])).toEqual(expect.arrayContaining([
      "budget.mediaMonthly", `${GOAL}.baselineValue`]));
    expect(marketingUnassumed(b, [{ field: "budget.mediaMonthly" },
      { field: `${GOAL}.baselineValue` }, { field: `${GOAL}.targetValue` }]))
      .toEqual([]);
  });
});

describe("the questions document for the client", () => {
  it("groups the questions and names what waits for each", () => {
    const view = marketingQuestionsView(brief());
    const all = view.flatMap((g) => g.questions);
    expect(all).toHaveLength(7);
    const payer = all.find((q) => q.field === "budget.platformPayer");
    expect(payer?.waits).toEqual(["paid-media-plan", "campaign-build"]);
    expect(all.find((q) => q.field === "snapshot.zone")?.waits)
      .toEqual([]);
  });
  it("is empty when the section is not applicable", () => {
    expect(marketingQuestionsView({ questionsForClient:
      { notApplicable: "complete" } })).toEqual([]);
  });
});
