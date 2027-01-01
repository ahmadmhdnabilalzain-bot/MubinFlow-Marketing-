// The ad lists ask what a later step uses and each thing once (LEDGER
// 5dq, 5di): no package of ads, and the social pages' addresses once.
import { describe, expect, it } from "vitest";
import { MARKETING_INTAKE_FIELDS } from "@payroll/contract";
import { marketingIntakeSet }
  from "../../../src/marketing/services/intake-chat-sets";

describe.each(["paid-social"] as const)("%s", (service) => {
  const lines = marketingIntakeSet(service).stages
    .flatMap((s) => s.questions);
  const line = (f: string) => lines.find((q) => q.field === f)!;

  it("asks for no ad package", () => {
    expect(lines.map((q) => q.field)).not.toContain("tier");
    expect(MARKETING_INTAKE_FIELDS[service].required)
      .not.toContain("tier");
  });
  it("asks for the social pages that are not on the website", () => {
    expect(MARKETING_INTAKE_FIELDS[service].required)
      .toContain("socialPages");
    expect(line("socialPages").en.join(" "))
      .toMatch(/not on your website.*address/i);
    expect(line("socialPages").readFrom).toContain("site-text");
  });
  it("asks for no page address a second time", () => {
    for (const f of ["identity", "metaPage"]) {
      expect(line(f).en.join(" "), f).not.toMatch(/address|link to/i);
    }
  });
});
