import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { monitorAction } from "@payroll/marketing-connect-zernio";
import { CFG } from "./schedule-kit";

const ROOT = path.resolve(__dirname, "../../..");
const rows = (JSON.parse(readFileSync(path.join(ROOT, "org/packages.json"),
  "utf8")) as { services: Record<string, unknown>[] }).services;
const row = (id: string) =>
  rows.find((s) => s.id === id) as Record<string, any>;
const def = row("social-content-scheduling");
const paid = row("paid-ads-management");

describe("the service definition in org/packages.json", () => {
  it("exists with the id the owner's service map uses", () => {
    expect(def).toBeDefined();
    expect(def.overrides).toEqual(["4gl"]);
  });
  it("says what the code does: 48 hours, own accounts, client money", () => {
    expect(def.approval.social.signedInOrSilenceHours).toBe(CFG.silenceHours);
    expect(def.approval.social.regulatedClientSilence).toBe(false);
    expect(paid.approval.campaignBudget.silenceApproves).toBe(false);
    expect(def.accounts.ownAccountsOnly).toBe(true);
    expect(def.accounts.agencyAccountsNeverUsed).toBe(true);
    expect(def.accounts.areas).toEqual(["posting"]);
    expect(paid.ads.adAccount).toBe("client");
    expect(paid.ads.currency).toBe("AED");
  });
  it("planted: the warn share and the pause in the file are the code's",
    () => {
      const ok = { campaignId: "c", adAccountId: "a", dailyAed: 1,
        totalAed: 100, by: "x", at: "", how: "client-signed-in" as const };
      expect(monitorAction(paid.ads.warnAtShare * 100, ok)).toBe("warn");
      expect(monitorAction(paid.ads.warnAtShare * 100 - 1, ok)).toBe("ok");
      expect(paid.ads.pauseAtApprovedTotal).toBe(true);
      expect(monitorAction(100, ok)).toBe("pause");
    });
  it("keeps every paid ads term in the paid ads row (5dk)", () => {
    expect([def.ads, def.approval.campaignBudget,
      def.accounts.campaignAreas]).toEqual([undefined, undefined,
      undefined]);
    expect(def.steps).not.toContain("campaign");
    expect(def.steps).not.toContain("monitor");
    expect(paid.name).toBe("Paid ads management");
    expect(existsSync(path.join(ROOT, paid.code.order))).toBe(true);
  });
  it("names code that exists", () => {
    const parts = [def.code.order, def.code.connector, def.code.units,
      [].concat(def.code.gate).join("")];
    for (const p of parts) expect(existsSync(path.join(ROOT, p))).toBe(true);
  });
});
