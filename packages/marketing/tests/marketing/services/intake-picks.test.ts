// "All" is a true answer where a line picks from a known set, and the
// examples a client likes never hold an order (LEDGER 5dq): none given
// means we choose our own direction. Only a promise to send waits.
import { describe, expect, it } from "vitest";
import type { MarketingIntakeService } from "@payroll/contract";
import { marketingFloorOf }
  from "../../../src/marketing/services/intake-chat-floor";
import { marketingIntakeLine, marketingLineRefusal }
  from "../../../src/marketing/services/intake-lines";

const refused = (s: MarketingIntakeService, f: string, v: string) =>
  marketingLineRefusal(marketingIntakeLine(s, f)!, v);

const ALL = ["all", "All of them", "everything", "all of it", "الكل",
  "كلها", "كل شي", "كل شيء", "جميعها"];

const PICKS: [MarketingIntakeService, string][] = [
  ["paid-social", "emirates"],
  ["paid-social", "audience"], ["paid-social", "media"],
  ["organic-social", "media"],
  ["organic-social", "occasions"], ["logo-identity", "usages"],
  ["logo-identity", "files"], ["website", "aiMedia"]];

describe("a line that picks from a known set closes on all", () => {
  it.each(PICKS)("%s %s", (s, f) => {
    for (const v of ALL) expect(refused(s, f, v), v).toBeUndefined();
  });
  it.each(["buyer", "offer", "whyUs"])("%s stays refused", (f) => {
    for (const v of ALL) {
      expect(refused("website", f, v), v).toBeDefined();
    }
  });
  it("branches needs the places named, identity never takes all", () => {
    for (const v of ALL) {
      expect(refused("website", "branches", v), v).toBeDefined();
      expect(refused("paid-social", "identity", v), v).toBeDefined();
    }
    expect(refused("website", "branches", "all emirates")).toBeUndefined();
  });
  it("organic audience asks who, so all is no answer there", () => {
    expect(refused("organic-social", "audience", "all")).toBeDefined();
  });
});

const NONE_SAID = ["no idea", "I don't know", "not sure", "dunno",
  "honestly, no idea", "ما أدري", "مدري", "لا أعرف", "later", "بعدين",
  "maybe later", "let me think about it"];
const PROMISES = ["I will send two tomorrow", "I'll send it later",
  "will share some tmrw", "no idea yet, I will send them",
  "سأرسلها غدا", "برسله لك", "راح أرسله لكم", "سوف أرسلها لاحقًا"];

const filed = (v: string) => marketingFloorOf({ service: "website",
  turns: [{ from: "client", text: v }], floor: {}, benchmarks: [],
  uploads: [], sector: "software" } as never,
{ say: "", floor: [{ field: "references", value: v }] }, "2026-12-31");

describe("the examples a client likes never hold the order", () => {
  it.each(NONE_SAID)("%s is none", (v) => {
    expect(refused("website", "references", v)).toBeUndefined();
    expect(filed(v).floor["references"]?.value).toBe("none");
  });
  it.each(PROMISES)("%s waits, with our own direction offered", (v) => {
    const why = refused("website", "references", v);
    expect(why).toMatch(/stays open/);
    expect(why).toMatch(/our own direction/);
    expect(filed(v).floor["references"]).toBeUndefined();
  });
  it("closes once they accept our own direction", () => {
    expect(refused("website", "references", "none")).toBeUndefined();
  });
});
