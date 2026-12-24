// 5ca: code lets the client's own ad money into a mail; a second reader
// judges by meaning whether a sum there is given as our price.
import { afterEach, describe, expect, it } from "vitest";
import {
  marketingUseMailReader, queueClientMessage, type MarketingMailReader,
} from "../src/client-messages";

const kept = new Map<string, unknown>();
const e = { host: { ports: { store: { list: async () => ({ ok: true,
  records: [] }), get: async () => ({ ok: false }) } } },
records: { get: async (_c: string, k: string) => kept.get(k),
  put: async (_c: string, k: string, v: unknown) => {
    kept.set(k, v); } } } as never;
const mail = (key: string, en: string) => ({ client: "c-1", key,
  kind: "note", at: "2026-12-20T06:00:00Z", en,
  ar: "الخطة جاهزة لديكم الآن." });
const seen: string[][] = [];
// a planted stand-in: it takes "for us" as our price
const planted: MarketingMailReader = async (i) => {
  seen.push(i.figures);
  return /for us/.test(i.mail) ? { ok: false, reason: "our price" }
    : { ok: true, reason: "" };
};

describe("a sum in a mail is read by meaning", () => {
  afterEach(() => marketingUseMailReader(undefined));
  it("refuses the one that is ours, which code alone lets pass",
    async () => {
      marketingUseMailReader(planted);
      await expect(queueClientMessage(e, mail("m-1",
        "Your budget covers AED 3000 for us."))).rejects
        .toThrow(/our price/);
      expect(kept.size).toBe(0);
    });
  it("lets the client's own money go, and reads no mail without a sum",
    async () => {
      marketingUseMailReader(planted);
      seen.length = 0;
      await queueClientMessage(e, mail("m-2",
        "Your budget of AED 3000 is set with the platforms."));
      await queueClientMessage(e, mail("m-3", "Your plan is ready."));
      expect(seen).toEqual([["AED 3000"]]);
    });
});
