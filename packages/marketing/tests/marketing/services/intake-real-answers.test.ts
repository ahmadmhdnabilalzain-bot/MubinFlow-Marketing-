// A line closes on a fact the client confirmed (LEDGER 5dq, 5dp): never
// on a put-off, an answer that says nothing or a bare yes; and a true
// answer is never refused.
import { describe, expect, it } from "vitest";
import { MARKETING_INTAKE_SERVICES } from "@payroll/contract";
import { marketingFloorOf }
  from "../../../src/marketing/services/intake-chat-floor";
import { marketingIntakeSet }
  from "../../../src/marketing/services/intake-chat-sets";
import { marketingIntakeLine, marketingLineRefusal }
  from "../../../src/marketing/services/intake-lines";

const line = (f: string, s: (typeof MARKETING_INTAKE_SERVICES)[number]
  = "website") => marketingIntakeLine(s, f)!;
const refused = (f: string, v: string) =>
  marketingLineRefusal(line(f), v);

const PUT_OFF = ["I will get back to you", "ask me next week", "no idea",
  "honestly, no idea", "dunno", "idk", "will share it tmrw",
  "I'll send it later", "Well, not sure yet", "let me check and confirm",
  "I don\u2019t know the price yet", "maybe later", "Get back to you soon",
  "I need to ask my partner", "sorry, no idea!", "I will send them tomorrow",
  "سأرسله غدا", "سارسله غداً", "بعدين", "ما أدري", "ما ادري", "مدري",
  "برسله لك", "والله ما أدري", "لا أعرف", "لا أعلم بعد؟", "لا أدري.",
  "بـعـديـن", "مَا أَدْرِي", "بخبرك بعدين", "اسألني الأسبوع الجاي",
  "راح أرسله لكم", "سوف أرسلها لاحقًا", "خلني أتأكد", "ما عندي فكرة",
  "يعني بعدين، إن شاء الله", "لست متأكدا", "سأعود إليك", "برجع لك"];

const THIN = ["fine", "standard", "everyone", "normal prices", "nice",
  "Everyone!", "just the usual", "good quality", "normal", "all people",
  "it depends", "standard prices", "everybody", "anyone", "nice service",
  "عادي", "الكل", "زين", "تمام", "عَادِي", "للجميع", "كل الناس",
  "أسعار عادية", "مثل العادة", "حلو", "ممتاز", "يعتمد"];

const FACT = ["offer", "buyer", "whyUs", "licence", "goal"];

describe("a put-off keeps the line open as later", () => {
  it.each(PUT_OFF)("%s", (v) => {
    for (const f of [...FACT, "references"]) {
      expect(refused(f, v), f).toMatch(/stays open|not answered/);
    }
    expect(refused("offer", v)).toMatch(/later/);
  });
});

describe("an answer that says nothing closes no fact line", () => {
  it.each(THIN)("%s", (v) => {
    for (const f of FACT) expect(refused(f, v), f).toBeDefined();
  });
});

const TRUE_ANSWERS: [string, string][] = [
  ["buyer", "everyone who owns a cat"],
  ["offer", "standard size A4"],
  ["offer", "we normally charge 200"],
  ["offer", "a nice 20% off every Sunday"],
  ["yearAhead", "later this year we open a second branch in Sharjah"],
  ["rivals", "No Idea Studio and Later Cafe"],
  ["rivals", "Fine Standard Trading LLC"],
  ["rivals", "Everyone Fitness"],
  ["buyer", "not sure of the split, but mostly 40 villa owners a month"],
  ["offer", "we will send a WhatsApp reminder the day before"],
  ["offer", "we will give a 10% discount all December"],
  ["buyer", "الكل من أصحاب القطط في دبي"],
  ["offer", "سنرسل للزبون رسالة تأكيد بعد كل طلب"],
  ["yearAhead", "لاحقا هذا العام سنفتتح فرعا ثانيا في الشارقة"],
  ["offer", "بعدين نضيف التوصيل، أما الآن فالكيك فقط"],
  ["rivals", "مطعم الزين ومؤسسة تمام"],
];

it.each(TRUE_ANSWERS)("a true answer stands, %s: %s", (field, v) => {
  const why = refused(field, v);
  expect(why === undefined || /whole story/.test(why), why).toBe(true);
});

describe("a bare yes or no closes no line but a consent", () => {
  const all = MARKETING_INTAKE_SERVICES.flatMap((service) =>
    marketingIntakeSet(service).stages.flatMap((s) => s.questions)
      .filter((q) => q.answer !== "consent").map((q) =>
        [service, q.field ?? q.records!, q] as const));
  it.each(all)("%s %s", (_s, _f, q) => {
    const asked = { ...q, field: q.field ?? q.records };
    for (const v of ["yes", "Yes please", "ok", "yes we do", "نعم",
      "أيوه", "اكيد"]) {
      expect(marketingLineRefusal(asked, v), v).toBeDefined();
    }
  });
  it.each(["references", "assets", "campaigns"])(
    "%s takes a none or a no", (f) => {
      const q = marketingIntakeSet("paid-social").stages
        .flatMap((s) => s.questions).find((x) => x.id === f)!;
      for (const v of ["none", "no", "لا"]) {
        expect(marketingLineRefusal({ ...q, field: f }, v), v)
          .toBeUndefined();
      }
    });
  it.each([["website", "feel"], ["logo-identity", "markKind"],
    ["logo-identity", "leadScript"]] as const)(
    "%s %s takes no bare no or none", (s, f) => {
      for (const v of ["no", "none", "لا", "nice", "عادي"]) {
        expect(marketingLineRefusal(line(f, s), v), v).toBeDefined();
      }
    });
  it("a consent line still closes on yes", () => {
    for (const f of ["afterPayment", "proofRights"]) {
      for (const v of ["yes", "نعم", "تمام", "fine"]) {
        expect(refused(f, v), `${f} ${v}`).toBeUndefined();
      }
    }
  });
});

it("takes a buyer named by a trait, never a bare everyone", () => {
  const filed = (v: string) => marketingFloorOf({ service: "website",
    turns: [{ from: "client", text: v }], floor: {}, benchmarks: [],
    uploads: [], sector: "software" } as never,
  { say: "", floor: [{ field: "buyer", value: v }] }, "2026-12-31");
  expect(filed("everyone who owns a cat").problems).toEqual([]);
  expect(filed("everyone").floor["buyer"]).toBeUndefined();
});
