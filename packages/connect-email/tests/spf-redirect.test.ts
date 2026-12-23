// SPF with `redirect=`: the target's record is the one judged, and all
// its lookups count towards the limit of ten (RFC 7208 6.1, 4.6.4).
import { describe, expect, it } from "vitest";
import { checkSpf, followSpf } from "../src/index";

const zone = (z: Record<string, string[]>) => {
  const asked: string[] = [];
  return { asked, dns: async (n: string) => { asked.push(n);
    return z[n] ?? []; } };
};
const top = ["v=spf1 redirect=_spf.a.example"];

describe("an SPF redirect", () => {
  it("is followed and judged by the record it leads to", async () => {
    const z = zone({ "_spf.a.example": ["v=spf1 ip4:192.0.2.0/24 ~all"] });
    expect((await followSpf(top, z.dns)).verdict).toBe("ok");
    expect(z.asked).toEqual(["_spf.a.example"]);
    const open = zone({ "_spf.a.example": ["v=spf1 +all"] });
    expect((await followSpf(top, open.dns)).verdict).toBe("fail");
  });
  it("counts lookups along the way", async () => {
    const six = "include:x ".repeat(6);
    const z = zone({ "_spf.a.example": [`v=spf1 ${six}redirect=b.example`],
      "b.example": [`v=spf1 ${six}-all`] });
    const f = await followSpf(top, z.dns);
    expect(f).toMatchObject({ verdict: "fail" });
    expect(f.notes.join()).toMatch(/limit is 10/);
  });
  it("stops at ten when it goes round in a circle", async () => {
    const z = zone({ "_spf.a.example": top });
    expect((await followSpf(top, z.dns)).verdict).toBe("fail");
    expect(z.asked.length).toBeLessThanOrEqual(10);
  });
  it("to a name with no record is an error", async () => {
    const f = await followSpf(top, zone({}).dns);
    expect(f.verdict).toBe("fail");
    expect(f.notes.join()).toMatch(/no SPF record/);
  });
  it("is ignored when the record has its own all", async () => {
    const z = zone({});
    const f = await followSpf(["v=spf1 redirect=b.example -all"], z.dns);
    expect(f.verdict).toBe("ok");
    expect(z.asked).toEqual([]);
  });
  it("is not called a missing all when nobody followed it", () => {
    expect(checkSpf(top)).toMatchObject({ verdict: "warn" });
  });
});
