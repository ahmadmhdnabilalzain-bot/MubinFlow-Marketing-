import { describe, expect, it } from "vitest";
import type { AdsInbound, AdsPlatform } from "../src/ads-ports";
import {
  adsReplies, recordedReplyModel, runReplies, type ReplyDoor,
} from "../src/ads-replies";
import type { ReplyFacts } from "../src/ads-reply-rules";
import { memoryRecords } from "../src/records";

const NOW = "2026-12-10T12:00:00.000Z";
const FACTS: ReplyFacts = { regulated: false, never: ["competitor"],
  officialChannel: "clinic.example/contact",
  approved: [
    { topic: "hours", en: "We open 8am to 10pm every day.",
      ar: "نفتح من ٨ صباحا إلى ١٠ مساء كل يوم." },
    { topic: "booking", en: "Book on WhatsApp: 0500000000.",
      ar: "احجز عبر واتساب: 0500000000." },
    { topic: "price", en: "Our set box is AED 45.",
      ar: "سعر البوكس ٤٥ درهما." }] };
const NO_PRICE: ReplyFacts = { ...FACTS,
  approved: FACTS.approved.filter((a) => a.topic !== "price") };

const msg = (id: string, text: string, p: Partial<AdsInbound> = {}):
AdsInbound => ({ id, platform: "meta", kind: "comment", from: "u1", text,
  at: "2026-12-10T11:00:00.000Z", ...p });

function rig(f: ReplyFacts = FACTS, inbound: AdsInbound[] = []) {
  const wrote: string[] = [];
  const door = (refuse = false): ReplyDoor => ({
    read: async () => inbound,
    write: async (_c, _o, to, text) => {
      if (refuse) return false;
      wrote.push(`${to.id}:${text}`); return true;
    } });
  const doors: Partial<Record<AdsPlatform, ReplyDoor>> = { meta: door(),
    tiktok: door(), x: door(), snapchat: door() };
  const port = adsReplies({ doors, facts: async () => f,
    model: recordedReplyModel, now: () => NOW });
  return { port, wrote, doors };
}

const draftOf = (text: string, f = FACTS, p: Partial<AdsInbound> = {}) =>
  rig(f).port.draft("c", "o", msg("m", text, p));

describe("answered alone", () => {
  it("thanks, in the person's language", async () => {
    expect((await draftOf("Love this, thank you!")).hold).toBeUndefined();
    const ar = await draftOf("ما شاء الله رائع، شكرا");
    expect(ar.hold).toBeUndefined();
    expect(ar.text).toMatch(/[\u0600-\u06FF]/);
  });
  it("approved facts, word for word", async () => {
    expect((await draftOf("What are your opening hours?")).text)
      .toBe(FACTS.approved[0]!.en);
    expect((await draftOf("كيف أحجز؟ واتساب")).text)
      .toBe(FACTS.approved[1]!.ar);
  });
  it("a published price, never an unpublished one", async () => {
    expect((await draftOf("how much is the box?")).text)
      .toBe("Our set box is AED 45.");
    const d = await draftOf("how much is the box?", NO_PRICE);
    expect(d.hold).toBe("unpublished-price");
    expect(d.text).not.toMatch(/\d/);
  });
  it("politics and religion get a neutral thanks only", async () => {
    const d = await draftOf("What do you think of the election?");
    expect(d.hold).toBeUndefined();
    expect(d.text).not.toMatch(/election/i);
  });
});

describe("held for the client", () => {
  const held: [string, string, string][] = [
    ["complaint", "This is the worst service, I am disappointed",
      "complaint"],
    ["complaint (Emirati)", "الخدمة مب زين وتاخير", "complaint"],
    ["refund", "I want a refund please", "money"],
    ["health", "I am pregnant, is it safe for me?", "health"],
    ["legal", "My lawyer will write to you", "legal-or-press"],
    ["press", "I am a journalist at a newspaper", "legal-or-press"],
    ["threat", "I will expose you all", "threat"],
    ["personal", "my passport number is on the form", "personal-details"],
    ["never list", "Are you better than competitor X?", "never-list"],
    ["mixed", "Thank you but the box was damaged", "complaint"],
    ["no answer", "Can you come to my wedding in Paris?", "unsure"],
  ];
  it.each(held)("%s", async (_n, text, why) => {
    const d = await draftOf(text);
    expect(d.hold).toBe(why);
  });
  it("the note for a threat or a legal matter says nothing", async () => {
    expect((await draftOf("I will expose you all")).text).toBe("");
    expect((await draftOf("my lawyer")).text).toBe("");
  });
});

describe("regulated sectors", () => {
  const reg: ReplyFacts = { ...FACTS, regulated: true };
  it("no advice, no claim of approval: team and official channel", async () => {
    const d = await draftOf("Is this treatment right for me?", reg);
    expect(d.hold).toBe("regulated");
    expect(d.text).toContain("clinic.example/contact");
    expect(d.text).not.toMatch(/approved|licen|certif|guarantee/i);
  });
  it("still thanks, and gives the client's own hours", async () => {
    expect((await draftOf("thank you", reg)).hold).toBeUndefined();
    expect((await draftOf("when do you open?", reg)).text)
      .toBe(FACTS.approved[0]!.en);
  });
  it("words the model adds are checked: a claim is held", async () => {
    const claims = adsReplies({ doors: {}, facts: async () => reg,
      model: async () => ({ text: "We are fully licensed and approved." }),
      now: () => NOW });
    expect((await claims.draft("c", "o", msg("m", "thanks!"))).hold)
      .toBe("unsure");
    const fig = adsReplies({ doors: {}, facts: async () => FACTS,
      model: async () => ({ text: "Only AED 20 today!" }), now: () => NOW });
    expect((await fig.draft("c", "o", msg("m", "thanks!"))).hold)
      .toBe("unsure");
    const doubt = adsReplies({ doors: {}, facts: async () => FACTS,
      model: async () => ({ text: "Thanks!", unsure: true }),
      now: () => NOW });
    expect((await doubt.draft("c", "o", msg("m", "thanks!"))).hold)
      .toBe("unsure");
  });
  it("send refuses unsafe text on its own", async () => {
    const r = rig(reg);
    const s = await r.port.send("c", "o", msg("m", "hi"),
      "We are approved by the regulator.");
    expect(s).toEqual({ ok: false, why: "refused" });
    expect(r.wrote).toEqual([]);
  });
});

describe("the doors", () => {
  it("Meta messages keep the 24-hour window", async () => {
    const r = rig();
    const ok = msg("a", "hi", { kind: "message",
      at: "2026-12-09T13:00:00.000Z" });
    const late = msg("b", "hi", { kind: "message",
      at: "2026-12-09T11:59:00.000Z" });
    expect(await r.port.send("c", "o", ok, "Thank you.")).toEqual(
      { ok: true });
    expect(await r.port.send("c", "o", late, "Thank you.")).toEqual(
      { ok: false, why: "window-closed" });
    expect(r.wrote).toEqual(["a:Thank you."]);
  });
  it("a comment has no window", async () => {
    const old = msg("c1", "hi", { at: "2026-11-01T00:00:00.000Z" });
    expect(await rig().port.send("c", "o", old, "Thank you."))
      .toEqual({ ok: true });
  });
  it("a platform with no reply door promises none", async () => {
    const r = rig(FACTS, [msg("s", "hi", { platform: "snapchat" })]);
    expect(await r.port.inbox("c", "o", "snapchat", NOW)).toEqual([]);
    const to = msg("s", "hi", { platform: "snapchat" });
    expect(await r.port.send("c", "o", to, "Thanks")).toEqual(
      { ok: false, why: "no-reply-door" });
    const dm = msg("t", "hi", { platform: "tiktok", kind: "message" });
    expect(await r.port.send("c", "o", dm, "Thanks")).toEqual(
      { ok: false, why: "no-reply-door" });
    const none = adsReplies({ doors: {}, facts: async () => FACTS,
      model: recordedReplyModel, now: () => NOW });
    expect(await none.send("c", "o", msg("z", "hi"), "Thanks")).toEqual(
      { ok: false, why: "no-reply-door" });
  });
  it("the platform's refusal is reported", async () => {
    const door: ReplyDoor = { read: async () => [],
      write: async () => false };
    const p = adsReplies({ doors: { meta: door }, facts: async () => FACTS,
      model: recordedReplyModel, now: () => NOW });
    expect(await p.send("c", "o", msg("m", "hi"), "Thanks")).toEqual(
      { ok: false, why: "refused" });
  });
});

describe("the step", () => {
  it("answers once, holds the rest, and never answers twice", async () => {
    const inbound = [msg("1", "Thank you!"), msg("2", "refund please"),
      msg("3", "hours?", { kind: "message" }),
      msg("4", "hi", { kind: "message", at: "2026-12-01T00:00:00.000Z" })];
    const r = rig(FACTS, inbound);
    const rec = memoryRecords();
    const a = await runReplies(r.port, rec, "c", "o", ["meta"], "x");
    expect(a.sent).toBe(2);
    expect(a.held.map((h) => `${h.id}:${h.why}`).sort())
      .toEqual(["2:money", "4:unsure"]);
    const b = await runReplies(r.port, rec, "c", "o", ["meta"], "x");
    expect(b).toEqual({ sent: 0, held: [], skipped: 4 });
    expect(r.wrote.length).toBe(2);
  });
  it("a closed window is held, not lost", async () => {
    const m = msg("w", "thanks", { kind: "message",
      at: "2026-12-01T00:00:00.000Z" });
    const r = rig(FACTS, [m]);
    const run = await runReplies(r.port, memoryRecords(), "c", "o",
      ["meta"], "x");
    expect(run.held).toEqual([{ id: "w", why: "window-closed" }]);
  });
});
