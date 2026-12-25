import { describe, expect, it } from "vitest";
import { marketingSiteCheck } from "../src/check";
import { dohLookup } from "../src/doh";
import type { Http } from "@payroll/marketing-site-deploy";
import { doh, dohAnswer, hours, NOW, scripted } from "./kit";

const D = "client-site.ae";
const dns = (a: string) => ({ [doh(D, "A")]: dohAnswer(1, a),
  [doh(D, "CNAME")]: { status: 200, body: '{"Status":0}' } });
const web = (status: number): Http => async () => ({ status, headers: {},
  body: new TextEncoder().encode("<html>") });
const expectA = (ip: string) => ({ domain: D,
  pointsAt: { type: "A" as const, content: ip }, pages: [{ path: "/" }] });
const lk = (a: string) => dohLookup(scripted({ domain: D, http: {} }, dns(a)));

describe("the live site check", () => {
  const run = (web_: Http, look: ReturnType<typeof lk>, ip = "192.0.2.10") =>
    marketingSiteCheck(expectA(ip), web_, look, hours(2));
  it("passes when DNS and HTTPS answer", async () => {
    expect(await run(web(200), lk("192.0.2.10"))).toMatchObject({
      passed: true, mode: "answers-only", https: true,
      dnsPointsAtHost: true });
  });
  it("fails on wrong DNS and names what answered", async () => {
    const c = await run(web(200), lk("198.51.100.7"));
    expect(c.passed).toBe(false);
    expect(c.problems.join(" ")).toMatch(/198.51.100.7/);
  });
  it("fails when HTTPS does not answer 200", async () => {
    const c = await run(web(502), lk("192.0.2.10"));
    expect(c).toMatchObject({ passed: false, https: false });
  });
  it("a request that throws is a failed check, not a pass", async () => {
    const down: Http = async () => { throw new Error("no route"); };
    const c = await run(down, lk("192.0.2.10"));
    expect(c.pages).toEqual([{ path: "/", status: 0 }]);
    expect(c.passed).toBe(false);
  });
  it("a DNS read that fails is a problem, not a pass", async () => {
    const bad = dohLookup(scripted({ domain: D, http: {} },
      { [doh(D, "A")]: { status: 500, body: "" } }));
    const c = await run(web(200), bad);
    expect(c.passed).toBe(false);
    expect(c.problems.join(" ")).toMatch(/DNS could not be read/);
  });
});
