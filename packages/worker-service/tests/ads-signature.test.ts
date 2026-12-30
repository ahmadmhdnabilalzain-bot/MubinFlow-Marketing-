// The creative director signs every ad before the client is asked: no
// signature, no approval; three refused rewrites go up.
import { describe, expect, it } from "vitest";
import {
  adSignKey, ADS_SIGNED, signedAds, type AdsSigner,
} from "../src/ads-signature";
import { adActRefusal } from "../src/ads-act-gate";
import { adMark } from "../src/ads-mark";
import type { AdsCreative } from "../src/ads-ports";
import { pointedRead }
  from "../../../tools/lib/points-testkit.mjs";
import { marketingMemoryStore } from "@payroll/marketing/marketing";
import { withSigned } from "./ads-kit";

const C = "demo-bakery", O = "o1";
const AD: AdsCreative = { id: "cr-meta", platform: "meta",
  text: { en: "Fresh coffee", ar: "" } };
const PLAN = { id: "p1", monthlyAed: 0, totalAed: 0, startDate: "",
  platforms: [] };
const store = () => {
  const m = new Map<string, unknown>();
  return { m, get: async <T>(c: string, k: string) =>
    m.get(`${c}|${k}`) as T | undefined,
  put: async (c: string, k: string, v: unknown) => {
    m.set(`${c}|${k}`, structuredClone(v)); },
  list: async () => [] };
};
const signer = (verdicts: ("clear" | "stop")[], asked: string[] = []):
  AdsSigner => ({ about: async () => "BRIEF-AND-EXAMPLES",
  file: async () => new Uint8Array(),
  report: async () => ({ note: {}, bytes: new Uint8Array() }),
  read: (seat) => pointedRead(async (q) => {
    asked.push(`${seat}\n${q.question}\n${q.material}`);
    // each seat in its own words: a ruling that only says the question
    // back is no ruling (5dq)
    return { verdict: verdicts.shift() ?? "clear", why: `${seat} read it`,
      costMicros: 0 };
  }) });
const run = (records: ReturnType<typeof store>, s: AdsSigner) => {
  let n = 0;
  return signedAds({ records: records as never, client: C, order: O,
    plan: PLAN, signer: s, now: () => "2026-12-25T10:00:00Z",
    store: withSigned(marketingMemoryStore()), form: async () => undefined,
    write: async () => [{ ...AD, text: { en: `Coffee ${n += 1}`, ar: "" } }],
  }, [AD]);
};

describe("the creative director's signature", () => {
  it("reads the whole ad with the brief and files it", async () => {
    const r = store(), asked: string[] = [];
    const [ad] = await run(r, signer(["clear"], asked));
    expect(asked[0]).toContain("Fresh coffee");
    expect(asked[0]).toContain("BRIEF-AND-EXAMPLES");
    expect(await r.get(ADS_SIGNED, adSignKey(C, O, ad!)))
      .toMatchObject({ by: "creative-director" });
  });
  it("has the writer mend what it refuses, then signs", async () => {
    const r = store();
    const [ad] = await run(r, signer(["stop", "clear"]));
    expect(ad!.text.en).toBe("Coffee 1");
    expect(await r.get(ADS_SIGNED, adSignKey(C, O, ad!))).toBeDefined();
  });
  it("goes up after three rounds; the ruling signs or holds", async () => {
    const r = store();
    const [ad] = await run(r, signer(["stop", "stop", "stop", "stop",
      "clear"]));
    expect(await r.get(ADS_SIGNED, adSignKey(C, O, ad!)))
      .toMatchObject({ by: "managing-director" });
    // the manager read the signed brief, the words and the ad (5dp)
    const seen: string[] = [];
    await run(store(), signer(["stop", "stop", "stop", "stop", "clear"],
      seen));
    const ruling = seen.find((q) => q.includes("You are the manager above"))!;
    for (const part of ["sell more bread", "keep it warm", "Coffee 3"]) {
      expect(ruling).toContain(part);
    }
    // refused, and the manager keeps the ruling: no signature
    await expect(run(store(), signer(Array(20).fill("stop"))))
      .rejects.toThrow(/no signature/);
    // one side accepts: the manager is asked to take the decision back,
    // and what then stands is signed
    const back = store(), asked: string[] = [];
    const [kept] = await run(back, signer(["stop", "stop", "stop", "stop",
      "stop", "stop"], asked));
    expect(asked.some((q) => q.includes("take your "))).toBe(true);
    expect(await back.get(ADS_SIGNED, adSignKey(C, O, kept!)))
      .toMatchObject({ by: "managing-director" });
  });
  it("is what approve-creative needs", async () => {
    const r = store();
    const state = { built: {}, creatives: { "cr-meta": { creative: AD,
      rounds: 0, status: "shown" } } };
    await r.put("ads-order", `${C}/${O}`, state);
    const ask = () => adActRefusal(r as never, C, O, {
      kind: "approve-creative", creative: "cr-meta",
      shown: adMark(AD, 0) });
    expect(await ask()).toBe("unsigned");
    await run(r, signer(["clear"]));
    expect(await ask()).toBeNull();
  });
});
