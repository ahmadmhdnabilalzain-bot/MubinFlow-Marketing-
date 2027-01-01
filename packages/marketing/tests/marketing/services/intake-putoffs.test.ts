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

const TRUE = ["later this year we add catering",
  "pass holders get 10% off", "one second-hand bookshop with a cafe",
  "we check our website orders each morning and bake them the same day",
  "still and sparkling water, delivered to offices",
  "waiting rooms and lobbies, we furnish them",
  "not sure of the split, but mostly 40 villa owners a month",
  "we open later on Fridays", "No Idea Studio and Later Cafe",
  "not sure of the date, but it is a tailor shop for men in Deira",
  "بعدين نضيف التوصيل، أما الآن فالكيك فقط"];

describe("a put-off or a word that says nothing", () => {
  it.each(SAID)("keeps the offer open: %s", (v) => {
    expect(refused("offer", v)).toBeDefined();
  });
  it.each(TRUE)("is not read into a fact: %s", (v) => {
    expect(refused("offer", v)).toBeUndefined();
  });
});

/** How 920c6363e8 refused a put-off or a thin answer, frozen. */
const OLD = [new RegExp("^((later|maybe|perhaps|tbd|not yet|not sure|"
  + "not now|don't know|do not know|i don't know|i do not know|i'm not "
  + "sure|to be (decided|confirmed))\\b.*|(i|we)('ll| will) (send|tell|"
  + "share|give|check|let)\\b.*|لاحقا.*|لا أعرف.*)$"),
new RegExp("^(we(('|’)?ll| will) see|good|as usual|the usual|as before|"
  + "normal|whatever|you know( .{0,20})?)$")];
const OLD_SAID = [...SAID, "later", "maybe next week", "perhaps in June",
  "tbd", "not yet", "not now", "don't know", "do not know the number",
  "I'm not sure yet", "to be confirmed", "we'll send it over",
  "we will tell you", "I will let you know", "we will check", "لاحقاً",
  "لاحقا إن شاء الله", "لا أعرف", "we'll see", "good", "as usual",
  "the usual", "as before", "normal", "whatever", "you know the usual"];
/** True answers the earlier rule refused: the only differences. */
const ALLOWED = ["later this year we open in Sharjah",
  "we will give a 10% discount all December",
  "we will send a WhatsApp reminder the day before"];
it("refuses all that was refused before, but three true answers", () => {
  const was = [...OLD_SAID, ...ALLOWED].filter((v) => OLD.some((r) =>
    r.test(v.toLowerCase().replace(/[.!?]+$/, ""))));
  expect(was).toEqual(expect.arrayContaining(ALLOWED));
  expect(was.length).toBeGreaterThan(20);
  expect(was.filter((v) => refused("offer", v) === undefined))
    .toEqual(ALLOWED);
});

const later = (field: string, held: string, v: string) =>
  marketingFloorOf({ service: "paid-social", benchmarks: [], uploads: [],
    sector: "software", turns: [{ from: "client", text: v }],
    floor: { [field]: { value: held, at: "2026-12-30", said: "0" } } } as
    never, { say: "", floor: [{ field, value: v }] }, "2026-12-31");

describe("an answer put off after it was given", () => {
  const HELD = "AED 5000 a month";
  it.each(["let me check that again", "I don't know any more",
    "ما عاد أدري، خلني أتأكد"])("taken back, shown to confirm: %s", (v) => {
    const r = later("budget", HELD, v);
    expect(r.floor["budget"]).toEqual({ value: HELD, at: "2026-12-31" });
    expect(r.prefilled?.["budget"]).toBe("read");
  });
  it.each(["بعدين", "let me check and tell you later", "idk", "fine"])(
    "not taken back, it stays closed: %s", (v) => {
      const r = later("budget", HELD, v);
      expect(r.floor["budget"]?.said).toBe("0");
      expect(r.floor["budget"]?.value).toBe(HELD);
      expect(r.prefilled?.["budget"]).toBeUndefined();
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
