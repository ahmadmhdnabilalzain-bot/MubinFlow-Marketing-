// A put-off said any way keeps its line open, a later one withdraws the
// answer held, and "none" closes only a line where none is an answer.
import { describe, expect, it } from "vitest";
import type { MarketingIntakeService } from "@payroll/contract";
import { marketingFloorOf }
  from "../../../src/marketing/services/intake-chat-floor";
import { marketingIntakeLine, marketingLineRefusal }
  from "../../../src/marketing/services/intake-lines";

const refused = (f: string, v: string,
  s: MarketingIntakeService = "website") =>
  marketingLineRefusal(marketingIntakeLine(s, f)!, v);

const SAID = ["I'll send the details on whatsapp", "maybe later idk",
  "I don't know, ask him",
  "not sure, I'll check with the boss and tell you tommorow",
  "I will send you everything on Sunday", "not yet, still working on it",
  "not sure what you mean", "لا أعرف والله لازم أسأل أخوي",
  "لاحقا لما أرجع من السفر", "idk man", "no idea lol", "skip", "pass",
  "brb", "one sec", "hold on", "can we do this later?", "not decided",
  "still thinking", "latr", "as above", "same as I said",
  "check our instagram", "it's on the website", "ask my manager",
  "we do everything", "many services", "quality products",
  "we are the best", "whoever", "برد عليك باجر", "بعطيك خبر",
  "بدزلك اياه", "إيه", "اي والله", "أوكي", "مثل ما قلت", "شوف الانستا",
  "موجود في الموقع", "اسأل المدير", "لحظة", "دقيقة", "بعد العيد",
  "لسه ما قررنا", "مش عارف", "مو عارف والله", "خدمات متنوعة",
  "ba3deen", "ma adri", "mb 3arf", "inshallah bukra", "khalni afakir",
  "3adi", "tamam"];

const TRUE = ["maybe 500 AED a box", "later this year we add catering",
  "pass holders get 10% off", "one second-hand bookshop with a cafe",
  "we check our website orders each morning and bake them the same day",
  "still and sparkling water, delivered to offices",
  "waiting rooms and lobbies, we furnish them",
  "not sure of the split, but mostly 40 villa owners a month",
  "بعدين نضيف التوصيل، أما الآن فالكيك فقط"];

describe("a put-off or a word that says nothing", () => {
  it.each(SAID)("keeps the offer open: %s", (v) => {
    expect(refused("offer", v)).toBeDefined();
  });
  it.each(TRUE)("is not read into a fact: %s", (v) => {
    expect(refused("offer", v)).toBeUndefined();
  });
});

const later = (field: string, held: string, v: string) =>
  marketingFloorOf({ service: "paid-social", benchmarks: [], uploads: [],
    sector: "software", turns: [{ from: "client", text: v }],
    floor: { [field]: { value: held, at: "2026-12-30", said: "0" } } } as
    never, { say: "", floor: [{ field, value: v }] }, "2026-12-31");

describe("an answer put off after it was given", () => {
  it.each(["let me check and tell you later", "بعدين",
    "I don't know anymore"])("opens the line again: %s", (v) => {
    expect(later("budget", "AED 5000 a month", v).floor["budget"])
      .toBeUndefined();
  });
  it("never drops the examples already named", () => {
    expect(later("references", "Cafe Lune, its photos", "بعدين")
      .floor["references"]?.value).toBe("Cafe Lune, its photos");
  });
});

describe("none closes only a line where none is an answer", () => {
  it.each(["contact", "offer", "goal", "buyer", "whyUs", "legalName",
    "publicPhone", "billTo", "licence"])("%s stays open", (f) => {
    for (const v of ["none", "no", "nothing", "لا"]) {
      expect(refused(f, v), v).toBeDefined();
    }
  });
  it.each(["tried", "mailbox", "brands", "worries", "never", "notReady",
    "guarantee", "dislike"])("%s takes it", (f) => {
    for (const v of ["none", "no", "لا"]) {
      expect(refused(f, v), v).toBeUndefined();
    }
  });
  it.each(["all of them please", "all of them inshallah"])(
    "%s is all of them", (v) => {
      expect(refused("media", v, "paid-social")).toBeUndefined();
    });
});
