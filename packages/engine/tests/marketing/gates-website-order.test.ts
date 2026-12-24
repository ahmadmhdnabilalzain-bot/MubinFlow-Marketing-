import { describe, expect, it } from "vitest";
import { MarketingServiceId } from "@payroll/contract";
import type { MarketingArtifactId } from "@payroll/contract";
import type { OrderPayment } from "../../src/marketing/pay-gate";
import type { MarketingHave } from "../../src/marketing/gates";
import { marketingCanStart } from "../../src/marketing/gates";
import { marketingClientFacts } from "../../src/marketing/conditions";

// LEDGER 4lm, 4lo: the website order is enforced in order: intake and
// council before the concept, the client's choice of motion before the
// build, payment before the build, and no motion for a static site.
const PAID = { order: "acme-job-1",
  orders: [{ id: "acme-job-1", paid: true }] };
const SCOPE = MarketingServiceId.options.filter((x) => x !== "agency-only");
const signed = (...ids: MarketingArtifactId[]): MarketingHave[] =>
  ids.map((artifact) => ({ artifact, version: 1,
    status: "signed-off" as const, clientApproved: true,
    period: "2026-12-01-31d" }));
const ask = (id: MarketingArtifactId, h: MarketingHave[],
  conditions: string[] = [], more: { order?: string; orders?: OrderPayment[];
    ownSite?: boolean } = {}) => marketingCanStart(id, h,
  { scope: SCOPE, period: "2026-12-01-31d", conditions, ...more });
// LEDGER 4re: concept work is asked with the job's own order paid.
const askPaid = (id: MarketingArtifactId, h: MarketingHave[],
  conditions: string[] = []) => ask(id, h, conditions, PAID);
const missing = (r: ReturnType<typeof ask>) => r.missing.map((m) =>
  m.artifact);
// LEDGER 4lu: a website job records its brand source before concepts.
const OWN = marketingClientFacts([], undefined, { brand: "existing",
  brandConfirmed: true });

describe("website-concept needs the intake and a council record", () => {
  const base = signed("client-brief", "council-record");
  it("starts on a new site with the intake and the council record", () => {
    expect(askPaid("website-concept", base, OWN).ok).toBe(true);
  });
  it("is refused with no council record", () => {
    const r = askPaid("website-concept", signed("client-brief"), OWN);
    expect(r.ok).toBe(false);
    expect(missing(r)).toEqual(["council-record"]);
  });
  it("is refused with no signed intake", () => {
    const r = askPaid("website-concept", signed("council-record"), OWN);
    expect(missing(r)).toEqual(["client-brief"]);
  });
  it("needs the website study when the job is an upgrade", () => {
    const up = marketingClientFacts([], undefined, { scenario: "upgrade",
      brand: "existing", brandConfirmed: true });
    const r = askPaid("website-concept", base, up);
    expect(r.ok).toBe(false);
    expect(missing(r)).toEqual(["assessment-website"]);
    expect(askPaid("website-concept",
      [...base, ...signed("assessment-website")], up).ok).toBe(true);
  });
  it("does not need the study on a new site", () => {
    const r = askPaid("website-concept", base, OWN);
    expect(r.advice.map((a) => a.artifact)).toContain("assessment-website");
    expect(r.ok).toBe(true);
  });
  it("cites strategy and brand only when they exist, never needs them",
    () => {
      expect(askPaid("website-concept", base, OWN).cite).toEqual([]);
      const r = askPaid("website-concept", [...base,
        ...signed("marketing-strategy", "brand-guidelines")], OWN);
      expect(r.ok).toBe(true);
      expect(r.cite).toEqual(["marketing-strategy", "brand-guidelines"]);
    });
  it("holds the council record to the same intake", () => {
    expect(askPaid("council-record", signed("client-brief")).ok)
      .toBe(true);
    expect(ask("council-record", []).ok).toBe(false);
    const up = marketingClientFacts([], undefined, { scenario: "upgrade" });
    expect(ask("council-record", signed("client-brief"), up).ok)
      .toBe(false);
  });
});

describe("motion follows the client's choice", () => {
  const moving = marketingClientFacts([], undefined, { motion: "made-3d" });
  const have = signed("website-design", "website-motion-choice");
  it("is not made for a static site, by rule", () => {
    const r = ask("website-motion", have, marketingClientFacts([],
      undefined, { motion: "live-3d" }));
    expect(r.ok).toBe(false);
    expect(r.code).toBe("not-applicable");
  });
  it("is not made before any choice is recorded", () => {
    expect(ask("website-motion", have, []).code).toBe("not-applicable");
  });
  it("is made for 3D and for animated", () => {
    expect(ask("website-motion", have, moving).ok).toBe(true);
    const anim = marketingClientFacts([], undefined, { motion: "film" });
    expect(ask("website-motion", have, anim).ok).toBe(true);
  });
  it("waits for the client's own approval of the choice", () => {
    const r = ask("website-motion", [...signed("website-design"),
      { ...signed("website-motion-choice")[0]!, clientApproved: false }],
    moving);
    expect(missing(r)).toEqual(["website-motion-choice"]);
  });
  it("is not made before the choice exists", () => {
    const r = ask("website-motion", signed("website-design"), moving);
    expect(missing(r)).toEqual(["website-motion-choice"]);
  });
});

describe("payment gates the build", () => {
  const core = signed("website-copy", "website-visuals", "website-design",
    "measurement-plan", "website-brief", "website-motion-choice");
  it("refuses the build while the order is unpaid", () => {
    const r = ask("website-build", core, [], { order: "acme-job-1",
      orders: [{ id: "acme-job-1", paid: false }] });
    expect(r.ok).toBe(false);
    expect(r.code).toBe("unpaid");
    expect(ask("website-build", core, []).code).toBe("unpaid");
  });
  it("starts the build once the order is paid (static)", () => {
    expect(ask("website-build", core, [], PAID).ok).toBe(true);
  });
  it("needs the motion too when the client chose 3D or animated", () => {
    const moving = marketingClientFacts([], undefined, { motion: "made-3d" });
    const r = ask("website-build", core, moving, PAID);
    expect(missing(r)).toEqual(["website-motion"]);
    expect(ask("website-build", [...core, ...signed("website-motion")],
      moving, PAID).ok).toBe(true);
  });
  it("needs the client's choice of motion, paid or not", () => {
    const r = ask("website-build", core.filter((h) =>
      h.artifact !== "website-motion-choice"), [], PAID);
    expect(missing(r)).toEqual(["website-motion-choice"]);
  });
  it("lets our own site build unpaid, by its recorded flag", () => {
    expect(ask("website-build", core, [], { ownSite: true }).ok).toBe(true);
    expect(ask("website-build", core, [], { ownSite: false }).code)
      .toBe("unpaid");
  });
  it("refuses every concept step while the order is unpaid (4re)",
    () => {
      const unpaid = { order: "acme-job-1",
        orders: [{ id: "acme-job-1", paid: false }] };
      const steps = [
        ["council-record", signed("client-brief")],
        ["website-concept", signed("client-brief", "council-record")],
        ["concept-preview", signed("council-record")],
        ["website-concept-pictures",
          signed("website-concept", "concept-preview")]] as const;
      for (const [id, h] of steps) {
        const r = ask(id, h, OWN, unpaid);
        expect(r.ok, id).toBe(false);
        expect(r.code, id).toBe("unpaid");
        expect(ask(id, h, OWN).code, id).toBe("unpaid");
      }
    });
  it("starts the intake's own steps with no payment", () => {
    const r = ask("client-brief", [], OWN, { order: "acme-job-1",
      orders: [{ id: "acme-job-1", paid: false }] });
    expect(r.ok).toBe(true);
    expect(r.code).not.toBe("unpaid");
  });
});
