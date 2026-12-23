// Review of the ads replies: no reply may claim an approval, a licence
// or a guarantee, or carry a figure nobody approved; a complaint is
// held whatever it is mixed with; a public reply is never written twice.
import { describe, expect, it } from "vitest";
import type { AdsInbound } from "../src/ads-ports";
import {
  adsReplies, recordedReplyModel, runReplies, type ReplyDoor,
} from "../src/ads-replies";
import {
  planReply, unsafeReply, type ReplyFacts,
} from "../src/ads-reply-rules";
import { memoryRecords, type ServiceRecords } from "../src/records";

const NOW = "2026-12-10T12:00:00.000Z";
const F: ReplyFacts = { regulated: false, never: [], approved: [
  { topic: "hours", en: "We open 8am to 50 minutes past 9pm.",
    ar: "نفتح من ٨ صباحا." },
  { topic: "booking", en: "Book on WhatsApp: 0500000000.",
    ar: "احجز عبر واتساب: 0500000000." }] };
const msg = (id: string, text: string): AdsInbound => ({ id,
  platform: "meta", kind: "comment", from: "u1", text,
  at: "2026-12-10T11:00:00.000Z" });

describe("words that must not go out", () => {
  it("a figure is judged as a whole number, not as a piece of one", () => {
    // "5" and "0" are inside the approved 50 and 0500000000.
    expect(unsafeReply("We are open 5 minutes.", F)).toBe(true);
    expect(unsafeReply("Call 050.", F)).toBe(true);
    expect(unsafeReply("We open 8am.", F)).toBe(false);
    expect(unsafeReply("Book on WhatsApp: 0500000000.", F)).toBe(false);
  });

  it.each([
    "We hold a trade licence.", "نحن نملك ترخيصا رسميا.",
    "We have the full approval of the authorities.",
    "We guarantee the result.", "نضمن لكم النتيجة.",
    "Our certificate is on the wall.", "We are regulated.",
    "Delivery is free for everyone.", "التوصيل مجاني للجميع.",
  ])("holds back: %s", (t) => {
    expect(unsafeReply(t, F)).toBe(true);
  });

  it("lets a free item through only where the client said it", () => {
    const f = { ...F, approved: [...F.approved, { topic: "delivery" as const,
      en: "Delivery is free in Dubai.", ar: "التوصيل مجاني في دبي." }] };
    expect(unsafeReply("Delivery is free in Dubai.", f)).toBe(false);
    expect(unsafeReply("Everything is free.", f)).toBe(true);
  });
});

describe("a complaint mixed with thanks", () => {
  it.each([
    "شكرا لكن الخدمة سيئة",
    "شكرا بس الأكل رديء",
    "Thank you but it was terrible",
  ])("is held: %s", (t) => {
    expect(planReply(t, F).kind).toBe("hold");
  });
});

describe("a public reply is written once", () => {
  function rig(failSecondPut: boolean) {
    const inner = memoryRecords();
    let failed = false;
    const rec: ServiceRecords = { ...inner,
      put: async (c, k, v) => {
        // The record that closes the message fails once, after the write.
        if (c === "ads-reply" && failSecondPut && !failed
          && (v as { state: string }).state !== "sending") {
          failed = true; throw new Error("disk full");
        }
        await inner.put(c, k, v);
      } };
    const wrote: string[] = [];
    const door: ReplyDoor = { read: async () => [msg("m1", "Thank you!")],
      write: async (_c, _o, to, text) => { wrote.push(`${to.id}:${text}`);
        return true; } };
    const port = adsReplies({ doors: { meta: door }, facts: async () => F,
      model: recordedReplyModel, now: () => NOW });
    return { rec, port, wrote };
  }

  it("a record that fails after the write does not bring a second write",
    async () => {
      const r = rig(true);
      await runReplies(r.port, r.rec, "c", "o", ["meta"],
        "2026-12-10T00:00:00.000Z").catch(() => undefined);
      const again = await runReplies(r.port, r.rec, "c", "o", ["meta"],
        "2026-12-10T00:00:00.000Z");
      expect(r.wrote).toHaveLength(1);
      expect(again.sent).toBe(0);
    });

  it("a door that throws holds that message and the pass goes on",
    async () => {
      const rec = memoryRecords();
      const doors: Record<string, ReplyDoor> = {
        meta: { read: async () => [msg("m1", "Thank you!"),
          msg("m2", "Thank you!")],
        write: async (_c, _o, to) => {
          if (to.id === "m1") throw new Error("network");
          return true;
        } } };
      const port = adsReplies({ doors, facts: async () => F,
        model: recordedReplyModel, now: () => NOW });
      const run = await runReplies(port, rec, "c", "o", ["meta"], "x");
      expect(run.sent).toBe(1);
      expect(run.held).toEqual([{ id: "m1", why: "refused" }]);
    });

  it("a platform whose inbox cannot be read does not stop the others",
    async () => {
      const rec = memoryRecords();
      const ok: ReplyDoor = { read: async () => [{ ...msg("t1", "Thanks!"),
        platform: "tiktok" }], write: async () => true };
      const bad: ReplyDoor = { read: async () => { throw new Error("x"); },
        write: async () => true };
      const port = adsReplies({ doors: { meta: bad, tiktok: ok },
        facts: async () => F, model: recordedReplyModel, now: () => NOW });
      const run = await runReplies(port, rec, "c", "o",
        ["meta", "tiktok"], "x");
      expect(run.sent).toBe(1);
    });
});
