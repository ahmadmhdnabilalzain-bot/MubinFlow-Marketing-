import { describe, expect, it } from "vitest";
import { marketingCloseGrant } from "../src/check";
import { dohLookup } from "../src/doh";
import { marketingOpenGrant } from "../src/grant";
import type { Http } from "@payroll/marketing-site-deploy";
import { doh, dohAnswer, hours, NOW, scripted } from "./kit";

const D = "client-site.ae";
const dns = (a: string) => ({ [doh(D, "A")]: dohAnswer(1, a),
  [doh(D, "CNAME")]: { status: 200, body: '{"Status":0}' } });
const web = (status: number): Http => async () => ({ status, headers: {},
  body: new TextEncoder().encode("<html>") });
const grant = (hoursValid?: number) => marketingOpenGrant({ id: "g-1",
  client: "acme-co", jobNumber: "C-0001-J001", domain: D, provider: "x",
  method: "scoped-token", scope: ["records"],
  ...(hoursValid ? { validForHours: hoursValid } : {}) }, NOW);
const expectA = (ip: string) => ({ domain: D,
  pointsAt: { type: "A" as const, content: ip }, pages: [{ path: "/" }] });
const lk = (a: string) => dohLookup(scripted({ domain: D, http: {} }, dns(a)));

describe("the check after the grant", () => {
  it("passes, then revokes the grant", async () => {
    const c = await marketingCloseGrant(grant(24), expectA("192.0.2.10"),
      web(200), lk("192.0.2.10"), hours(2));
    expect(c.check).toMatchObject({ passed: true, mode: "answers-only",
      https: true, dnsPointsAtHost: true });
    expect(c.grant.revokedAt).toBe(hours(2).toISOString());
    expect(c.closedBy).toMatchObject({ id: "web-developer",
      step: "grant-close", verb: "closes" });
    expect(c.clientAdvice[0]).toMatch(/Delete the API token/);
  });
  it("fails on wrong DNS and leaves the grant to expire", async () => {
    const c = await marketingCloseGrant(grant(24), expectA("192.0.2.10"),
      web(200), lk("198.51.100.7"), hours(2));
    expect(c.check.passed).toBe(false);
    expect(c.check.problems.join(" ")).toMatch(/198.51.100.7/);
    expect(c.grant.revokedAt).toBeUndefined();
    expect(c.clientAdvice.join(" ")).toMatch(/check failed/);
  });
  it("fails when HTTPS does not answer 200", async () => {
    const c = await marketingCloseGrant(grant(24), expectA("192.0.2.10"),
      web(502), lk("192.0.2.10"), hours(2));
    expect(c.check.passed).toBe(false);
    expect(c.check.https).toBe(false);
    expect(c.grant.revokedAt).toBeUndefined();
  });
  it("a request that throws is a failed check, not a pass", async () => {
    const down: Http = async () => { throw new Error("no route"); };
    const c = await marketingCloseGrant(grant(24), expectA("192.0.2.10"),
      down, lk("192.0.2.10"), hours(2));
    expect(c.check.pages).toEqual([{ path: "/", status: 0 }]);
    expect(c.check.passed).toBe(false);
  });
  it("a DNS read that fails is a problem, not a pass", async () => {
    const bad = dohLookup(scripted({ domain: D, http: {} },
      { [doh(D, "A")]: { status: 500, body: "" } }));
    const c = await marketingCloseGrant(grant(24), expectA("192.0.2.10"),
      web(200), bad, hours(2));
    expect(c.check.passed).toBe(false);
    expect(c.check.problems.join(" ")).toMatch(/DNS could not be read/);
  });
  it("does not revoke a grant that already expired", async () => {
    const c = await marketingCloseGrant(grant(1), expectA("192.0.2.10"),
      web(200), lk("192.0.2.10"), hours(3));
    expect(c.check.passed).toBe(true);
    expect(c.grant.revokedAt).toBeUndefined();
  });
});
