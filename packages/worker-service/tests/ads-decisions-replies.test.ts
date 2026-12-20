// FIX-ADS-DECISIONS e, f and g (the lead's rulings): a refused send is
// tried up to three times with backoff, then held; a message left
// "sending" over 15 minutes after a crash is shown to the operator and
// never sent twice; number words are figures; the client's mail checks
// our own lines only, not the creative text it quotes. Recorded doors.
import { describe, expect, it } from "vitest";
import { adsPreviewOver } from "../src/ads-preview";
import type { AdsInbound } from "../src/ads-ports";
import {
  adsReplies, recordedReplyModel, runReplies, type ReplyDoor,
} from "../src/ads-replies";
import { unsafeReply, type ReplyFacts } from "../src/ads-reply-rules";
import { plainProblems, queuedMessages } from "../src/client-messages";
import { memoryRecords } from "../src/records";
import { at, C, ORDER, START } from "./ads-kit";

const NOW = "2026-12-10T12:00:00.000Z";
const F: ReplyFacts = { regulated: false, never: [], approved: [
  { topic: "price", en: "Our set box is AED 50.", ar: "سعر البوكس ٥٠ درهما." },
  { topic: "hours", en: "We open at eight every day.",
    ar: "نفتح في الثامنة كل يوم." }] };
const m = (id: string): AdsInbound => ({ id, platform: "meta",
  kind: "comment", from: "u1", text: "Thank you!", at: NOW });
const SINCE = "2026-12-10T00:00:00.000Z";

function rig(writes: (n: number) => boolean | "throw") {
  const rec = memoryRecords();
  const waits: number[] = [];
  let n = 0;
  const door: ReplyDoor = { read: async () => [m("m1")],
    write: async () => {
      const r = writes(++n);
      if (r === "throw") throw new Error("network");
      return r;
    } };
  const port = adsReplies({ doors: { meta: door }, facts: async () => F,
    model: recordedReplyModel, now: () => NOW });
  const run = (now = NOW) => runReplies(port, rec, "c", "o", ["meta"],
    SINCE, { now: () => now, wait: async (ms) => { waits.push(ms); } });
  return { rec, run, waits, writes: () => n };
}

describe("ruling e: a send the platform refused", () => {
  it("is tried again, with backoff, and sent when it goes through",
    async () => {
      const r = rig((n) => n >= 3);
      const run = await r.run();
      expect(run.sent).toBe(1);
      expect(run.held).toEqual([]);
      expect(r.writes()).toBe(3);
      expect(r.waits).toHaveLength(2);
      expect(r.waits[1]!).toBeGreaterThan(r.waits[0]!);
    });
  it("is held after three tries, shown to the operator, never a fourth",
    async () => {
      const r = rig(() => false);
      const run = await r.run();
      expect(r.writes()).toBe(3);
      expect(run.held).toEqual([{ id: "m1", why: "refused" }]);
      const again = await r.run();
      expect(r.writes()).toBe(3);
      expect(again.skipped).toBe(1);
    });
  it("a door that throws may have written: held, not tried again",
    async () => {
      const r = rig(() => "throw");
      const run = await r.run();
      expect(r.writes()).toBe(1);
      expect(run.held).toEqual([{ id: "m1", why: "refused" }]);
    });
});

describe("ruling e: a message left sending after a crash", () => {
  const sending = (r: ReturnType<typeof rig>, since: string) =>
    r.rec.put("ads-reply", "c/o/meta/m1", { from: m("m1"),
      text: "Thank you, we are glad you wrote.", state: "sending",
      at: since });
  it("within 15 minutes is left alone", async () => {
    const r = rig(() => true);
    await sending(r, "2026-12-10T11:50:00.000Z");
    const run = await r.run();
    expect(r.writes()).toBe(0);
    expect(run.stuck ?? []).toEqual([]);
    expect(run.skipped).toBe(1);
  });
  it("after 15 minutes is shown to the operator, once, never sent",
    async () => {
      const r = rig(() => true);
      await sending(r, "2026-12-10T11:30:00.000Z");
      const run = await r.run();
      expect(r.writes()).toBe(0);
      expect(run.stuck).toEqual([{ id: "m1",
        since: "2026-12-10T11:30:00.000Z" }]);
      const rec = await r.rec.get<{ state: string }>("ads-reply",
        "c/o/meta/m1");
      expect(rec!.state).toBe("stuck");
      const again = await r.run("2026-12-10T13:00:00.000Z");
      expect(r.writes()).toBe(0);
      expect(again.stuck ?? []).toEqual([]);
    });
});

describe("ruling f: number words are figures", () => {
  it.each([
    "It is sixty dirhams.", "Only twenty-five dirhams today.",
    "A hundred dirhams off.", "السعر ستين درهم", "عشرين درهما فقط",
    "تخفيض ثلاثين بالمية",
  ])("is refused when nobody approved it: %s", (t) => {
    expect(unsafeReply(t, F)).toBe(true);
  });
  it("is allowed when the same figure is approved, in digits or words",
    () => {
      expect(unsafeReply("Our box is fifty dirhams.", F)).toBe(false);
      expect(unsafeReply("نفتح في الثامنة", F)).toBe(false);
      expect(unsafeReply("We open at eight.", F)).toBe(false);
      expect(unsafeReply("Our box is five dirhams.", F)).toBe(true);
    });
  it("a day name is not a figure", () => {
    expect(unsafeReply("نفتح يوم الاثنين", F)).toBe(false);
  });
});

describe("ruling g: the client's mail checks our own lines", () => {
  it("does not refuse the creative text it quotes", () => {
    expect(plainProblems("Your ads: Meta: “Order 1234 now, call our api "
      + "line”.")).toEqual([]);
    expect(plainProblems("إعلاناتكم: ميتا: “اطلب order 1234 api”."))
      .toEqual([]);
  });
  it("still refuses our own line outside the quotes", () => {
    expect(plainProblems("order 1234 is “fine”")).toEqual(["an id"]);
    expect(plainProblems("“fine” and the api failed")).toEqual(["jargon"]);
  });
  it("the preview mail goes out with such a creative", async () => {
    const records = memoryRecords();
    const e = { records, host: { ports: { notify: { put: async () =>
      ({ ok: true }) }, store: { get: async () => ({ ok: false }) } } } };
    const preview = adsPreviewOver(e as never, async () => [{ id: "cr-meta",
      platform: "meta", text: { en: "Order 1234 today via api.",
        ar: "اطلب order 1234 اليوم." } }], () => at(0));
    await preview.show(C, ORDER, { id: `${ORDER}-plan1`, monthlyAed: 3001,
      totalAed: 3000, startDate: "2026-12-02", platforms: [{
        platform: "meta", adAccountId: "meta-1", dailyAed: 50, days: 30,
        totalAed: 1500 }] });
    const mail = await queuedMessages(records, C);
    expect(mail).toHaveLength(1);
    expect(mail[0]!.en).toContain("“Order 1234 today via api”");
    expect(START).toBeTruthy();
  });
});
