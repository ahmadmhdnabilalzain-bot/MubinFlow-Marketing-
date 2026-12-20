import { afterAll, beforeAll, beforeEach, describe, expect, it }
  from "vitest";
import { allow, clientIp, forgetTries, keysHeld, MAX_KEYS }
  from "../src/server/rate-limit";
import { openSession, sendCode } from "../src/server/sign-in-core";
import { scriptedCode } from "../src/server/auth";
import { jobWorld } from "./job-world";

// The e-mailed code on the web path is limited like the API's: a
// person cannot ask again and again to get fresh tries at the code.
process.env["MARKETING_AUTH"] = "scripted";
const OWNER = "owner@kestrel.example";
type W = Awaited<ReturnType<typeof jobWorld>>;
let w: W;
beforeAll(async () => { w = await jobWorld(); }, 120_000);
afterAll(async () => { await w?.kit.close(); });
beforeEach(forgetTries);

describe("the web sign-in limits its tries", () => {
  it("stops code requests for one address, known or not", async () => {
    for (const email of [OWNER, "nobody@nowhere.example"]) {
      const s: string[] = [];
      for (let i = 0; i < 8; i++) s.push(await sendCode(email, "2.2.2.2"));
      expect(s[0]).toBe("ok");
      expect(s).toContain("limited");
      forgetTries();
    }
  });
  it("stops wrong codes, even when a new code is asked for", async () => {
    const out: string[] = [];
    for (let i = 0; i < 40; i++) {
      await sendCode(OWNER, `3.3.3.${i}`);
      const r = await openSession(OWNER, "000000", `4.4.4.${i}`);
      out.push(r.ok ? "in" : r.error);
    }
    expect(out).toContain("limited");
    // once limited, even the right code does not open a session
    const right = scriptedCode(OWNER);
    if (right) {
      const r = await openSession(OWNER, right, "5.5.5.5");
      expect(r.ok).toBe(false);
    }
  });
  it("stops one address from many requests", async () => {
    const s: string[] = [];
    for (let i = 0; i < 40; i++) {
      s.push(await sendCode(`n${i}@nowhere.example`, "6.6.6.6"));
    }
    expect(s).toContain("limited");
  });
});

describe("the counter of tries", () => {
  it("holds a bounded number of keys", () => {
    allow("victim", 1, 600_000);
    for (let i = 0; i < MAX_KEYS + 500; i++) allow(`k${i}`, 1, 600_000);
    expect(keysHeld()).toBeLessThanOrEqual(MAX_KEYS);
  });
  it("reads the address a trusted proxy saw, not what the caller wrote",
    () => {
      const h = (v: string) => ({ get: () => v });
      expect(clientIp(h("1.1.1.1, 9.9.9.9"), {})).toBe("9.9.9.9");
      expect(clientIp(h("6.6.6.6"), {})).toBe("6.6.6.6");
      expect(clientIp(h(""), {})).toBe("local");
      expect(clientIp(h("a, 1.1.1.1, 9.9.9.9"),
        { MARKETING_TRUSTED_HOPS: "2" })).toBe("1.1.1.1");
    });
});
