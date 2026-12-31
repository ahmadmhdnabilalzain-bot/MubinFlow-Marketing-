// No line of a checklist is skipped by a natural answer (LEDGER 5dq,
// 5dv): a line a skip rule reads holds only its canonical names, and
// anything else on file leaves nothing out.
import { describe, expect, it } from "vitest";
import {
  MARKETING_INTAKE_SERVICES, MARKETING_SECTORS,
} from "@payroll/contract";
import { marketingFloorOf }
  from "../../../src/marketing/services/intake-chat-floor";
import { marketingPrefillFromProfile }
  from "../../../src/marketing/services/intake-chat-profile";
import { marketingIntakeSet }
  from "../../../src/marketing/services/intake-chat-sets";
import { MARKETING_LINE_NAMES, marketingLineNames }
  from "../../../src/marketing/services/intake-canon";
import {
  marketingIntakeLine, marketingLineRefusal, marketingLineSkipped,
} from "../../../src/marketing/services/intake-lines";

const profile = (say: string) => ({ client: "noor-oven", version: 1,
  products: [], documents: [], approved: [], facts: [{ say,
  area: "language", key: "language", stated: true,
  at: "2026-12-30T09:00:00Z",
  source: { kind: "chat", ref: "x", seat: "client-onboarding" } }] });

type Service = (typeof MARKETING_INTAKE_SERVICES)[number];
const questions = (s: Service) =>
  marketingIntakeSet(s).stages.flatMap((x) => x.questions);
const ruled = MARKETING_INTAKE_SERVICES.flatMap((service) =>
  questions(service).flatMap((q) => q.skipIf && "line" in q.skipIf
    ? [{ service, q, rule: q.skipIf }] : []));
const skipped = (service: Service, field: string, value: string,
  target: string, said: string | undefined = "0") =>
  marketingLineSkipped({ service, sector: "software",
    floor: { [field]: { value, at: "2026-12-30",
      ...(said === undefined ? {} : { said }) } } },
  questions(service).find((q) => q.id === target)!);

describe("the scan of every skip rule", () => {
  it.each(ruled)("$service $q.id reads canonical names",
    ({ service, q, rule }) => {
      const line = marketingIntakeLine(service, rule.line)!;
      expect(line.ruled, rule.line).toBe(true);
      expect(line.free, rule.line).not.toBe(true);
      if ("address" in rule || rule.is !== undefined) {
        expect(["site", "website"]).toContain(rule.line);
        if ("is" in rule && rule.is) expect(rule.is).toBe("none");
        return;
      }
      for (const w of rule.lacks!) {
        expect(MARKETING_LINE_NAMES[rule.line], `${q.id} ${w}`)
          .toContain(w);
      }
    });
});

/** Line, service, what a client says naturally, English and Arabic. */
const NATURAL: [Service, string, string[]][] = [
  ["logo-identity", "pieces", ["all of them", "everything", "all",
    "business cards and a stamp", "the full set", "كلها", "كل شيء",
    "بطاقات وختم", "cards, stamp and the rest", "no stamp"]],
  ["logo-identity", "language", ["both", "الاثنين", "اللغتين", "bilingual",
    "the two", "عربي وانجليزي", "English only, no Arabic", "none"]],
  ["paid-social", "channels", ["all platforms", "انستغرام وتيك توك",
    "social media", "everywhere", "you choose", "search", "insta",
    "كل المنصات", "instagram and the others"]],
  ["organic-social", "package", ["the bigger one", "the large package",
    "الباقة الأكبر", "24 pieces a month", "٢٤", "none"]],
  ["website", "site", ["yes we have one", "لا يوجد", "not yet", "no",
    "our old one is down"]],
  ["logo-identity", "website", ["the usual one", "same as before",
    "لا يوجد", "info@zaytoon.example"]],
];

describe("a natural answer is refused with the names", () => {
  it.each(NATURAL.flatMap(([s, f, says]) => says.map((v) => [s, f, v] as
    const)))("%s %s: %s", (service, field, v) => {
    const q = marketingIntakeLine(service, field)!;
    expect(marketingLineRefusal(q, v)).toBeDefined();
    expect(marketingLineNames(field, v)).toBeUndefined();
  });
  it("names them, and asks again only where the meaning is unclear",
    () => {
      const q = marketingIntakeLine("logo-identity", "pieces")!;
      const why = marketingLineRefusal(q, "all of them");
      expect(why).toContain("cards, signature, stamp, letterhead, "
        + "presentation");
      expect(why).toContain("none");
      expect(why).toMatch(/only where .* not clear/);
    });
  it("the agent's turn leaves the line open", () => {
    const st = { service: "logo-identity", benchmarks: [], uploads: [],
      floor: {}, sector: "software",
      turns: [{ from: "client", text: "all of them" }] } as never;
    const r = marketingFloorOf(st, { say: "",
      floor: [{ field: "pieces", value: "all of them" }] }, "2026-12-30");
    expect(r.floor["pieces"]).toBeUndefined();
    expect(r.problems.join()).toContain("letterhead");
  });
});

const CANON: [Service, string, string[]][] = [
  ["logo-identity", "pieces", ["cards", "Cards, Stamp and Signature",
    "cards، stamp، letterhead، presentation", "none"]],
  ["logo-identity", "language", ["english", "arabic",
    "English and Arabic", "arabic, english"]],
  ["paid-social", "channels", ["instagram, tiktok", "google", "x", "Meta"]],
  ["organic-social", "package", ["12", "24"]],
  ["website", "site", ["none", "https://zaytoon.example/"]],
  ["logo-identity", "website", ["www.zaytoon.example", "none"]],
];

it.each(CANON.flatMap(([s, f, says]) => says.map((v) => [s, f, v] as
  const)))("%s %s: %s closes", (service, field, v) => {
  expect(marketingLineRefusal(marketingIntakeLine(service, field)!, v))
    .toBeUndefined();
});

describe("a value on file that is not canonical skips nothing", () => {
  it.each(ruled)("$service $q.id", ({ service, q, rule }) => {
    for (const v of ["all of them", "both", "الاثنين", "yes we have one",
      "the bigger one", "our old site is down"]) {
      expect(skipped(service, rule.line, v, q.id), v).toBe(false);
    }
  });
  it("and canonical names skip exactly what they leave out", () => {
    const logo = (v: string, id: string) =>
      skipped("logo-identity", "pieces", v, id);
    expect(logo("cards, stamp", "cards")).toBe(false);
    expect(logo("cards, stamp", "licenceNumber")).toBe(false);
    expect(logo("cards, stamp", "letterhead")).toBe(true);
    expect(logo("none", "stampYes")).toBe(true);
    const ads = (v: string, id: string) =>
      skipped("paid-social", "channels", v, id);
    expect(ads("instagram, x", "metaPage")).toBe(false);
    expect(ads("instagram, x", "xPayment")).toBe(false);
    expect(ads("instagram, x", "tiktokIdentity")).toBe(true);
    expect(ads("snapchat", "snapchatProfile")).toBe(false);
    expect(skipped("organic-social", "package", "24", "videoSplit"))
      .toBe(false);
    expect(skipped("organic-social", "package", "12", "videoSplit"))
      .toBe(true);
    expect(skipped("website", "site", "none", "change")).toBe(true);
    expect(skipped("website", "site", "https://a.ae/", "change"))
      .toBe(false);
  });
});

it("a ruled line in the profile is prefilled only in its names",
  async () => {
    for (const [value, held] of [["both", false],
      ["English and Arabic", true]] as const) {
      const st = await marketingPrefillFromProfile(
        { read: async () => profile(value) } as never, { service: "website",
          client: "noor-oven", floor: {}, turns: [] }, "2026-12-30");
      expect("language" in st.floor, value).toBe(held);
    }
  });

const bySector = MARKETING_INTAKE_SERVICES.flatMap((service) =>
  questions(service).filter((q) => q.skipIf && "sector" in q.skipIf)
    .map((q) => ({ service, q })));

describe("a sector outside our list leaves no line out", () => {
  it.each(bySector)("$service $q.id", ({ service, q }) => {
    const out = (sector: string) => marketingLineSkipped(
      { service, sector, floor: {} }, q);
    expect(MARKETING_SECTORS).not.toContain("medical");
    expect(out("medical")).toBe(false);
    expect(out("software")).toBe(true);
  });
});
