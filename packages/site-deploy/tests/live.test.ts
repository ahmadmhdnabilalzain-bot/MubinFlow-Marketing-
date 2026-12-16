import { describe, expect, it } from "vitest";
import {
  liveCheck, recordProblems, type Resolver,
} from "../src";
import { on, reply, scripted } from "./kit";

const enc = (s: string) => new TextEncoder().encode(s);
const D = "demobakery.example";
const PAGES = [{ path: "/", bytes: enc("<h1>Home</h1>") },
  { path: "/menu", bytes: enc("<h1>Menu</h1>") }];
const res = (a: string[], c: string[] = []): Resolver => ({
  a: async () => a, cname: async () => c });
const IN = { domain: D, pointsAt: { type: "A" as const,
  content: "198.51.100.7" }, pages: PAGES, version: 3,
at: "2026-12-16T10:00:00Z" };
const site = () => scripted(
  on("GET", `https://${D}/menu`, reply(200, "<h1>Menu</h1>")),
  on("GET", `https://${D}/`, reply(200, "<h1>Home</h1>")));

describe("the live check", () => {
  it("passes when HTTPS answers, DNS points and pages match", async () => {
    const r = await liveCheck(site().http, res(["198.51.100.7"]), IN);
    expect(r).toMatchObject({ passed: true, https: true,
      dnsPointsAtHost: true, problems: [] });
  });
  it("fails when DNS points elsewhere", async () => {
    const r = await liveCheck(site().http, res(["203.0.113.9"]), IN);
    expect(r.passed).toBe(false);
    expect(r.dnsPointsAtHost).toBe(false);
  });
  it("fails when a page is served other than as built", async () => {
    const { http } = scripted(
      on("GET", `https://${D}/menu`, reply(200, "<h1>Old menu</h1>")),
      on("GET", `https://${D}/`, reply(200, "<h1>Home</h1>")));
    const r = await liveCheck(http, res(["198.51.100.7"]), IN);
    expect(r.passed).toBe(false);
    expect(r.pages.find((p) => p.path === "/menu")?.matchesBuild)
      .toBe(false);
  });
  it("fails when HTTPS does not answer at all", async () => {
    const http = async () => { throw new Error("refused"); };
    const r = await liveCheck(http, res(["198.51.100.7"]), IN);
    expect(r).toMatchObject({ passed: false, https: false });
  });
  it("fails when no built page is named", async () => {
    const r = await liveCheck(site().http, res(["198.51.100.7"]),
      { ...IN, pages: [] });
    expect(r.passed).toBe(false);
  });
  it("a resolver fault is a failed check, not a throw", async () => {
    const bad: Resolver = { a: async () => { throw new Error("down"); },
      cname: async () => [] };
    const r = await liveCheck(site().http, bad, IN);
    expect(r.passed).toBe(false);
    expect(r.problems.join()).toContain("DNS could not be read");
  });
});

describe("do the records resolve", () => {
  it("names each row that does not", async () => {
    const p = await recordProblems(res(["192.0.2.1"], ["host.example."]), [
      { name: D, type: "A", content: "198.51.100.7" },
      { name: `www.${D}`, type: "CNAME", content: "HOST.example" }]);
    expect(p).toHaveLength(1);
    expect(p[0]).toContain("198.51.100.7");
  });
});
