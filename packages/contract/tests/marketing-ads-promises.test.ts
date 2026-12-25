// The ads form offers only what an order can deliver.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ADS_GOALS, MarketingAdsForm, MarketingAdsFormInput,
  marketingAdsFormFields, MARKETING_INTAKE_FIELDS } from "../src";

const posted = (more: Record<string, string>) => {
  const f: Record<string, string> = { platform: "tiktok", goal: "visits",
    emirate: "dubai", language: "english", budget: "6000", ...more };
  return marketingAdsFormFields({ get: (k) => f[k] ?? null,
    getAll: (k) => f[k] ? [f[k]] : [] }) as Record<string, unknown>;
};

describe("the ads form", () => {
  it("offers no goal that no platform can run", () => {
    expect(ADS_GOALS).not.toContain("installs");
  });
  it("asks for no package: nothing reads one and none is sold", () => {
    expect(posted({ tier: "grow" })).not.toHaveProperty("tier");
    expect(MarketingAdsFormInput.shape).not.toHaveProperty("tier");
  });
  it("still reads a form saved with a package", () => {
    const old = { order: "o", client: "c",
      savedAt: "2026-12-01T00:00:00Z",
      platforms: [{ platform: "tiktok", adAccount: null }], goal: "visits",
      emirates: ["dubai"], languages: ["english"],
      adBudget: { monthlyAed: 6000, paidTo: "platforms" },
      package: { tier: "grow", price: null } };
    expect(MarketingAdsForm.safeParse(old).success).toBe(true);
    const { package: _, ...now } = old;
    expect(MarketingAdsForm.safeParse(now).success).toBe(true);
  });
});

describe("the paid social chat", () => {
  const set = JSON.parse(readFileSync(new URL(
    "../../../org/intake/paid-social.json", import.meta.url), "utf8")) as {
    stages: { questions: { id: string; en?: string[] }[] }[] };
  const asked = set.stages.flatMap((s) => s.questions);
  const said = (id: string) =>
    asked.find((q) => q.id === id)!.en!.join(" ");
  it("asks nothing the order does not use", () => {
    const f = MARKETING_INTAKE_FIELDS["paid-social"];
    for (const id of ["access", "launch"]) {
      expect(asked.map((q) => q.id)).not.toContain(id);
      expect([...f.required, ...f.optional]).not.toContain(id);
    }
    for (const id of ["goal", "destination"]) {
      expect(said(id)).not.toMatch(/message|WhatsApp|shop|track|AED/i);
    }
  });
  it("says the pictures and films are the client's own", () => {
    expect(said("assets")).toContain("we do not make them");
    expect(said("assets")).not.toContain("from scratch");
  });
});
