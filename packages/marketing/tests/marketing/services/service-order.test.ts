// What must exist before each service (LEDGER 4lu, 5dq): one table,
// read by the talk, the list and the payment door.
import { marketingChatKey } from "@payroll/contract";
import { describe, expect, it } from "vitest";
import {
  marketingIntakeLine, marketingLineRefusal,
} from "../../../src/marketing/services/intake-lines";
import {
  marketingClientHas, marketingOrderAsk, marketingServiceWaits,
} from "../../../src/marketing/services/service-order";

const NONE = { logo: false, site: false };
const ALL = ["search-optimisation", "website", "logo-identity",
  "organic-social", "paid-social"] as const;

describe("a client with a licence and nothing else", () => {
  it("cannot have a website until there is a logo", () => {
    expect(marketingServiceWaits("website", NONE)).toEqual(["logo"]);
    expect(marketingServiceWaits("logo-identity", NONE)).toEqual([]);
  });
  it("cannot have search until there is a live website", () => {
    expect(marketingServiceWaits("search-optimisation",
      { logo: true, site: false })).toEqual(["site"]);
  });
  it("needs a logo for anything designed with the brand", () => {
    for (const s of ["organic-social", "paid-social", "paid"] as const) {
      expect(marketingServiceWaits(s, NONE), s).toContain("logo");
    }
  });
  it("is told what each order needs, and offered the making", () => {
    expect(ALL.length).toBeGreaterThan(1);
    for (const s of ALL.filter((x) => x !== "logo-identity")) {
      expect(marketingOrderAsk(s, NONE), s).toContain("If not, we design");
    }
  });
  it("is told nothing when nothing is missing", () => {
    for (const s of ALL) {
      expect(marketingOrderAsk(s, { logo: true, site: true }), s).toBe("");
    }
  });
});

describe("the talk, when the website is insisted on first", () => {
  const line = () => marketingIntakeLine("website", "logoFiles")!;
  it.each(["none", "No logo", "we have no logo yet", "we don't have one",
    "لا يوجد", "ما عندنا شعار"])("%s keeps the line open and says the "
    + "order", (value) => {
    const why = marketingLineRefusal(line(), value);
    expect(why).toContain("Your website needs your logo.");
    expect(why).toContain("If not, we design it first");
    expect(why).toContain("keep every answer");
  });
  it.each(["we attached the logo file", "the logo you designed for us",
    "a picture of it only"])("%s closes it", (value) => {
    expect(marketingLineRefusal(line(), value)).toBeUndefined();
  });
  it("still takes 'none' in the logo service itself", () => {
    expect(marketingLineRefusal(
      marketingIntakeLine("logo-identity", "logoFiles")!, "none"))
      .toBeUndefined();
  });
});

type Rec = Record<string, unknown>;
const store = (chats: Record<string, Rec>) => ({
  get: async (_c: string, kind: string, key: string) => {
    const found = Object.entries(chats).find(([s]) => key
      === marketingChatKey("c", s as "website"));
    return kind === "intake-chat" && found
      ? { ok: true, record: found[1] } : { ok: false };
  },
}) as never;
const floor = (f: Record<string, string>) => ({ floor: Object.fromEntries(
  Object.entries(f).map(([k, value]) => [k, { value, said: 0 }])) });

describe("what the client has, read from where it stands", () => {
  it("has nothing with no records", async () => {
    expect(await marketingClientHas(store({}), "c")).toEqual(NONE);
  });
  it("counts their own logo file and address", async () => {
    expect(await marketingClientHas(store({ website: floor({
      logoFiles: "the file is attached", site: "https://nook.example" }),
    }), "c")).toEqual({ logo: true, site: true });
  });
  it("counts a logo of ours once approved, not the words none", async () => {
    const s = store({ website: floor({ logoFiles: "none", site: "none" }) });
    expect(await marketingClientHas(s, "c")).toEqual(NONE);
    expect(await marketingClientHas(s, "c", { logoApproved: true }))
      .toEqual({ logo: true, site: false });
  });
});
