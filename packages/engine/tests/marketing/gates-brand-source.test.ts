import { describe, expect, it } from "vitest";
import { MarketingServiceId } from "@payroll/contract";
import type { MarketingArtifactId } from "@payroll/contract";
import type { MarketingHave } from "../../src/marketing/gates";
import { marketingCanStart } from "../../src/marketing/gates";
import { marketingClientFacts } from "../../src/marketing/conditions";

// LEDGER 4lu: an existing brand is kept; no brand means the logo job
// comes first. The concept, its pictures and the visuals wait for it.
const SCOPE = MarketingServiceId.options.filter((x) => x !== "agency-only"
  && x !== "logo-identity");
const have = (...ids: MarketingArtifactId[]): MarketingHave[] =>
  ids.map((artifact) => ({ artifact, version: 1,
    status: "signed-off" as const, clientApproved: true,
    period: "2026-12-01-31d" }));
// LEDGER 4re: concept work needs the job's own order paid first.
const ask = (id: MarketingArtifactId, h: MarketingHave[], c: string[]) =>
  marketingCanStart(id, h, { scope: SCOPE, period: "2026-12-01-31d",
    conditions: c, order: "acme-job-1",
    orders: [{ id: "acme-job-1", paid: true }] });
const facts = (job: Parameters<typeof marketingClientFacts>[2]) =>
  marketingClientFacts([], undefined, job);
const missing = (r: ReturnType<typeof ask>) => r.missing.map((m) =>
  m.artifact);
const intake = have("client-brief", "council-record");
// LEDGER 4qe: the pictures step needs a passed concept-preview first.
const chain = have("website-concept", "concept-preview");
const STEPS = ["website-concept", "website-concept-pictures",
  "website-visuals"] as const;
const base = (id: string) => id === "website-concept" ? intake
  : id === "website-concept-pictures" ? chain
    : have("website-concept-pictures");

describe("a brand source is recorded before the concept", () => {
  it.each(STEPS)("%s is refused with no brand source", (id) => {
    const r = ask(id, base(id), []);
    expect(r.ok).toBe(false);
    expect(r.code).toBe("no-brand-source");
  });
  it("refuses an existing brand the client has not confirmed", () => {
    const f = facts({ brand: "existing", brandConfirmed: false });
    expect(ask("website-concept", intake, f).code)
      .toBe("no-brand-source");
  });
  it.each(STEPS)("%s passes on a confirmed existing brand", (id) => {
    const f = facts({ brand: "existing", brandConfirmed: true });
    expect(ask(id, base(id), f).ok).toBe(true);
  });
  it.each(STEPS)("%s needs no brand-guidelines on a website job", (id) => {
    const f = facts({ brand: "existing", brandConfirmed: true });
    const r = ask(id, base(id), f);
    expect(missing(r)).not.toContain("brand-guidelines");
    expect(r.ok).toBe(true);
  });
  it("needs brand-guidelines only when the order includes them", () => {
    const f = facts({ brand: "existing", brandConfirmed: true,
      brandGuidelinesOrdered: true });
    const r = ask("website-concept", intake, f);
    expect(missing(r)).toEqual(["brand-guidelines"]);
    expect(ask("website-concept", [...intake,
      ...have("brand-guidelines")], f).ok).toBe(true);
  });
});

describe("no brand: the logo job is delivered and approved first", () => {
  const none = facts({ brand: "none" });
  it.each(STEPS)("%s is refused with no approved logo", (id) => {
    const r = ask(id, base(id), none);
    expect(r.ok).toBe(false);
    expect(missing(r)).toEqual(["logo-routes"]);
  });
  it("is refused while the logo is delivered but not approved", () => {
    const unapproved = [{ ...have("logo-routes")[0]!,
      clientApproved: false }];
    const r = ask("website-concept", [...intake, ...unapproved], none);
    expect(missing(r)).toEqual(["logo-routes"]);
  });
  it.each(STEPS)("%s passes with an approved logo", (id) => {
    const r = ask(id, [...base(id), ...have("logo-routes")], none);
    expect(r.ok).toBe(true);
  });
});
