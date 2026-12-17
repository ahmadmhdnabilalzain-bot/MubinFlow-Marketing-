import { describe, expect, it } from "vitest";
import { marketingSiteCheck } from "../src/check";
import { dohLookup } from "../src/doh";
import { marketingPlainProblems } from "../src/plain";
import type { Http } from "@payroll/marketing-site-deploy";
import { passingRecords } from "./arabic-kit";
import { doh, dohAnswer, NOW, scripted } from "./kit";

const recs = await passingRecords();

const D = "client-site.ae";
const empty = { status: 200, body: '{"Status":0}' };
const web = (s: number): Http => async () => ({ status: s, headers: {},
  body: new Uint8Array() });
const expect_ = { domain: D, pointsAt: { type: "A" as const,
  content: "192.0.2.10" }, pages: [{ path: "/" }] };
const run = async (a: unknown, status: number) => {
  const extra = { [doh(D, "A")]: a as never, [doh(D, "CNAME")]: empty };
  const lk = dohLookup(scripted({ domain: D, http: {} }, extra));
  return marketingSiteCheck(expect_, web(status), lk, NOW);
};

describe("what is still wrong, in plain words", () => {
  it("says everything is right when it is, in both languages", async () => {
    const c = await run(dohAnswer(1, "192.0.2.10"), 200);
    expect(marketingPlainProblems(c, expect_, "en")[0]).toMatch(/Everything/);
    expect(marketingPlainProblems(c, expect_, "ar", recs)[0]).toMatch(/سليم/);
  });
  it("names the old value and the one it must be", async () => {
    const c = await run(dohAnswer(1, "198.51.100.7"), 200);
    const [s] = marketingPlainProblems(c, expect_, "en");
    expect(s).toContain("198.51.100.7");
    expect(s).toContain("192.0.2.10");
    expect(s).toMatch(/change the value, and save/);
    expect(marketingPlainProblems(c, expect_, "ar", recs)[0])
      .toContain("198.51.100.7");
  });
  it("says when the record is missing", async () => {
    const c = await run({ status: 200, body: '{"Status":0}' }, 200);
    expect(marketingPlainProblems(c, expect_, "en")[0])
      .toMatch(/no A record yet/);
  });
  it("says when DNS is right but the site does not answer", async () => {
    const c = await run(dohAnswer(1, "192.0.2.10"), 502);
    const s = marketingPlainProblems(c, expect_, "en");
    expect(s[0]).toMatch(/does not answer yet/);
    expect(s[1]).toMatch(/few hours/);
  });
  it("says so when DNS cannot be read, and does not blame the client",
    async () => {
      const c = await run({ status: 500, body: "" }, 200);
      expect(marketingPlainProblems(c, expect_, "en")[0])
        .toMatch(/could not read/);
    });
});
