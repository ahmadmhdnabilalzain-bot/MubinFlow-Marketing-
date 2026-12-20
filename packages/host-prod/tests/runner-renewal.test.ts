// SEO-L4: the renewal notice covers every service sold by the period
// (SEO, social, ads), not social alone. The walks prove the sending.
import { describe, expect, it } from "vitest";
import { MARKETING_SERVICES } from "@payroll/contract";
import { RENEWING_SERVICES } from "../src/runner-renewal";

describe("the services that renew", () => {
  it("include search, social and ads, each a real service", () => {
    for (const s of ["search-optimisation", "organic-social",
      "paid-social", "paid-search"]) {
      expect(RENEWING_SERVICES).toContain(s);
    }
    const ids: string[] = MARKETING_SERVICES.map((s) => s.id);
    for (const s of RENEWING_SERVICES) expect(ids).toContain(s);
  });
  it("leave out what is bought once", () => {
    for (const s of ["website", "logo-identity", "standalone"]) {
      expect(RENEWING_SERVICES).not.toContain(s);
    }
  });
});
