// A seat that also reads during intake names the intake job only where
// the caller stands in no job of an order: after the brief, the caller's
// job, order and brief hold.
import { describe, expect, it } from "vitest";
import { usageContext, withUsage } from "../../../tools/lib/usage.mjs";
import { asIntake } from "../src/intake-usage";

const seat = { client: "demo-bakery", step: "intake-look",
  role: "client-onboarding", service: "website" };
const under = () => asIntake(seat, () => usageContext()) as
  Record<string, unknown>;

describe("the job an intake seat names", () => {
  it("is the client's intake job, before any brief", () => {
    expect(under()).toMatchObject({ job: "INT-intake-demo-bakery",
      preBrief: true, services: ["website"] });
  });
  it("is the caller's own inside a job of an order", () => {
    const got = withUsage({ job: "C-0001-J001", order: "o1",
      step: "build", role: "web-developer", service: "social" }, under);
    expect(got).toMatchObject({ job: "C-0001-J001", order: "o1",
      step: "intake-look", role: "client-onboarding", service: "social" });
    expect(got["preBrief"]).toBeUndefined();
  });
  it("is the caller's own inside an order with an internal job", () => {
    const got = withUsage({ job: "INT-o1", order: "o1", step: "build",
      role: "web-developer" }, under);
    expect(got).toMatchObject({ job: "INT-o1", order: "o1" });
    expect(got["preBrief"]).toBeUndefined();
  });
});
