import { describe, expect, it } from "vitest";
import {
  answerArgs, buildAccessRequest, HOST_TYPES, HOSTS, type FormAnswer,
} from "../src";

const good = (over: Partial<FormAnswer> = {}): FormAnswer => ({
  hostType: "vercel", submittedBy: "client-owner", ownerTick: true,
  expiresOn: "2027-01-31",
  facts: { teamId: "team_demo", projectName: "demo-bakery" }, ...over });

describe("the access request", () => {
  it("is built for every host and never asks for an owner login", () => {
    for (const t of HOST_TYPES) {
      const r = buildAccessRequest(t, "2027-01-31");
      expect(r.purpose).toBe("site-host");
      expect(r.secretVia).toBe("secure-form-only");
      expect(r.bodyEn).toContain(HOSTS[t].where);
      expect(r.bodyEn).toContain("never in a message or an email");
      expect(r.bodyEn.toLowerCase()).not.toContain("admin password");
      expect(r.arStatus).toBe("needs-attested-usage-check");
    }
  });
  it("says so when the narrowest grant is still broad", () => {
    expect(buildAccessRequest("cpanel", "2027-01-31").bodyEn)
      .toContain("narrowest grant this host offers");
    expect(buildAccessRequest("vercel", "2027-01-31").bodyEn)
      .not.toContain("narrowest grant this host offers");
  });
  it("promises not to touch ownership, contacts or transfer", () => {
    expect(buildAccessRequest("sftp", "2027-01-31").bodyEn)
      .toContain("never change who owns your domain");
  });
});

describe("the form", () => {
  it("accepts a complete form from the owner", () => {
    expect(answerArgs(good())).toMatchObject({ ok: true });
  });
  it("refuses each missing piece and names it", () => {
    const refusals = [
      [good({ hostType: "godaddy-vps" as never }), "unknown-host",
        "operator"],
      [good({ submittedBy: "client-member" }), "owner-must-submit",
        "client"],
      [good({ ownerTick: false }), "ownership-not-confirmed", "client"],
      [good({ facts: { teamId: "team_demo" } }), "fields-missing",
        "client"],
      [good({ expiresOn: "next week" }), "bad-expiry", "client"],
      [good({ facts: { teamId: "t", projectName:
        "A1b2C3d4E5f6G7h8I9j0K1l2M3n4O5p6Q7" } }), "secret-in-fact",
        "client"],
    ] as const;
    for (const [a, code, next] of refusals) {
      expect(answerArgs(a as FormAnswer)).toMatchObject({ ok: false, code,
        next });
    }
  });
});
