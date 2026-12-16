import { describe, expect, it } from "vitest";
import type { MarketingDnsChange } from "@payroll/contract";
import {
  marketingAuthorise, marketingGrantState, marketingOpenGrant,
  marketingRecordChange, marketingRevoke, type ChangeRequest, type GrantInput,
} from "../src/grant";
import { NOW, hours } from "./kit";

const base: GrantInput = { id: "g-1", client: "acme-co",
  jobNumber: "C-0001-J001", domain: "client-site.ae", provider: "GoDaddy",
  method: "domain-connect", scope: ["records"], validForHours: 24 };
const grant = (o: Partial<GrantInput> = {}) =>
  marketingOpenGrant({ ...base, ...o }, NOW);
const set = (o: Partial<ChangeRequest> = {}): ChangeRequest => ({
  kind: "record-set", name: "www.client-site.ae", recordType: "CNAME",
  value: "site.host.example", ...o });

describe("grant lifetime", () => {
  it("ends after the hours given, and not before", () => {
    const g = grant();
    expect(marketingGrantState(g, hours(23))).toBe("active");
    expect(marketingGrantState(g, hours(24))).toBe("expired");
  });
  it("an open-ended grant never expires, a revoked one stops", () => {
    const g = grant({ validForHours: undefined });
    expect(g.openEnded).toBe(true);
    expect(marketingGrantState(g, hours(24 * 400))).toBe("active");
    const r = marketingRevoke(g, hours(2));
    expect(marketingGrantState(r, hours(3))).toBe("revoked");
    expect(marketingRevoke(r, hours(9)).revokedAt).toBe(r.revokedAt);
  });
});

describe("the gate", () => {
  it("accepts a site record inside the scope and the domain", () => {
    expect(marketingAuthorise(grant(), set(), hours(1))).toEqual({ ok: true });
    expect(marketingAuthorise(grant(), set({ name: "client-site.ae",
      recordType: "A", value: "192.0.2.10" }), hours(1))).toEqual({ ok: true });
  });
  it("refuses a grant used after expiry", () => {
    expect(marketingAuthorise(grant(), set(), hours(25)))
      .toEqual({ ok: false, refusal: "the grant is expired" });
  });
  it("refuses a revoked grant", () => {
    const r = marketingRevoke(grant(), hours(1));
    expect(marketingAuthorise(r, set(), hours(2)))
      .toEqual({ ok: false, refusal: "the grant is revoked" });
  });
  it("refuses a change outside the grant's scope", () => {
    expect(marketingAuthorise(grant(), { kind: "hosting-link",
      name: "client-site.ae" }, hours(1)))
      .toEqual({ ok: false, refusal: "the grant has no hosting scope" });
    expect(marketingAuthorise(grant(), { kind: "certificate",
      name: "_acme-challenge.client-site.ae", recordType: "TXT" }, hours(1)))
      .toMatchObject({ ok: false });
    expect(marketingAuthorise(grant({ scope: ["records", "certificate"] }),
      { kind: "certificate", name: "_acme-challenge.client-site.ae",
        recordType: "TXT", value: "token" }, hours(1))).toEqual({ ok: true });
  });
  it("refuses a name outside the client's domain", () => {
    for (const name of ["other.ae", "client-site.ae.evil.test",
      "xclient-site.ae"]) {
      expect(marketingAuthorise(grant(), set({ name }), hours(1)))
        .toMatchObject({ ok: false });
    }
  });
  it("never touches mail or kinds of record the site does not need", () => {
    for (const c of [set({ recordType: "MX", value: "mx.test" }),
      set({ recordType: "TXT", value: "v=spf1 include:x ~all" }),
      set({ recordType: "NS", value: "ns.test" }),
      set({ name: "s1._domainkey.client-site.ae" }),
      set({ name: "_dmarc.client-site.ae", recordType: "TXT" })]) {
      expect(marketingAuthorise(grant(), c, hours(1))).toMatchObject(
        { ok: false });
    }
  });
});

describe("the change log", () => {
  it("logs accepted and refused changes in order, with the reason", () => {
    const g = grant();
    const a = marketingRecordChange([], g, set(), hours(1));
    const b = marketingRecordChange(a.log, g,
      set({ name: "evil.test" }), hours(2));
    const log: MarketingDnsChange[] = b.log;
    expect(log.map((l) => [l.seq, l.accepted]))
      .toEqual([[1, true], [2, false]]);
    expect(log[1]?.refusal).toMatch(/outside client-site.ae/);
    expect(log[0]?.refusal).toBeUndefined();
  });
});
