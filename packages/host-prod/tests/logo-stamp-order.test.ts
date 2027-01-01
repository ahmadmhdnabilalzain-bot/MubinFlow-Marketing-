// A logo order from the intake chat to the kit's files: the stamp is
// made only on the client's yes to its exact words, a health business
// states its wording before paying, and an Arabic-only name is held
// before payment. The chat and the kit are the real code.
import { LICENCE, PERMIT }
  from "../../marketing/tests/marketing/services/true-answers";
import { marketingLogoLines, marketingLogoOwnList,
  marketingLogoStampWaits, marketingLogoUnstamped, marketingStampLine }
  from "@payroll/contract";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { describe, expect, it } from "vitest";
import { marketingChatKey } from "@payroll/contract";
import { parseSheet } from "../../business-kit/src/types";
import { sheetGaps } from "../../business-kit/src/gate";
import {
  BRIEF, CLIENT, HELD, allOf, chatRig,
} from "../../marketing/tests/marketing/services/intake-chat-kit";
import { logoSheet, type Asked } from "../src/logo-sheet";

const lib = (f: string) => import(pathToFileURL(path.resolve(
  import.meta.dirname, "../../../tools/lib", f)).href);
const { languagesAsked } = await lib("social-languages.mjs") as
  { languagesAsked: Asked };

const ANSWERS: Record<string, string> = {
  contact: "Salma Al Mansoori, owner, salma@zaytoon-cafe-dubai.com",
  offer: "Coffee and Emirati breakfast in Al Quoz.",
  goal: "Look warm and premium.", whyUs: "Slow-roasted beans.",
  feel: "Warm, hand-made.", names: "Zaytoon Cafe / مقهى زيتون",
  usages: "cards, stamp",
  pieces: "cards, stamp", language: "english, arabic",
  approver: "Salma only, within a day", files: "print and screen",
  launch: "1 February",
  legalName: "Zaytoon Cafe LLC / مقهى زيتون ذ.م.م",
  publicAddress: "Warehouse 4, Street 8, Al Quoz 3, Dubai",
  publicPhone: "+971 4 555 0182", publicEmail: "hello@zaytoon.example",
  about: "Slow-roasted coffee and breakfast.",
  services: "Coffee, Breakfast",
  licenceNumber: "1184357, Dubai Department of Economy and Tourism",
  licence: LICENCE };
// the Arabic lines the files print, as this client wrote them
const ARABIC: Record<string, string> = {
  aboutAr: "قهوة محمصة على مهل وفطور إماراتي",
  servicesAr: "قهوة مختصة، فطور إماراتي",
  addressAr: "مستودع ٤، شارع ٨، القوز ٣، دبي",
  authorityAr: "دائرة الاقتصاد والسياحة بدبي" };
const LIST = ["Logo in English and Arabic", "Business cards"];

/** `typed` is what the client wrote; the agent records `more` on top. */
async function intake(more: Record<string, string> = {},
  sector = "hospitality", typed = { ...ARABIC, ...more }) {
  const floor = allOf("logo-identity", Object.entries(
    { ...ANSWERS, ...ARABIC, ...(sector === "health"
      ? { permits: PERMIT } : {}), ...more })
    .map(([field, value]) => ({ field, value })))
    .filter((f) => f.value !== "");
  const turn = { say: `Shall we? We deliver: ${LIST.join(", ")}.`, floor,
    sector: { words: "A small business in Dubai.", id: sector },
    brief: BRIEF, benchmarks: [{ url: "https://example.com/cakes",
      like: "calm" }], assets: { copy: true, photos: false, logo: false },
    deliverables: LIST, ready: true };
  // sent back for what is missing, the seat asks the client for it
  const rig = await chatRig([() => ({ say: "Tell me." }), (i) =>
    i.notice ? { ...turn, ready: false, say: "One more thing?" }
      : turn], [HELD]);
  const s = await rig.chat.start({ client: CLIENT, order: "o-1",
    service: "logo-identity" });
  if (!s.ok) throw new Error(`start: ${s.message}`);
  const ref = marketingChatKey(CLIENT, "logo-identity");
  const r = await rig.chat.reply(ref, ["Here is everything.",
    ...Object.keys(ARABIC).map((k) => typed[k] ?? "")].join("\n"));
  const yes = await rig.chat.confirm(ref, "yes");
  const state = r.ok ? r.state : undefined;
  return { state: state!, yes,
    held: rig.seen.map((i) => i.notice ?? "").join("\n"),
    seen: rig.seen };
}

function sheetOf(st: Awaited<ReturnType<typeof intake>>["state"],
  sector: string, approved = st.deliverables?.list ?? []) {
  const made = logoSheet({ sector, approved, floor: Object.fromEntries(
    Object.entries(st.floor).map(([k, v]) => [k, v.value])),
  confirmedAt: "2026-12-24T03:00:00Z" }, languagesAsked);
  if (!made.ok) throw new Error(made.missing.join(", "));
  return made.sheet;
}

async function kitPaths(sheet: object): Promise<string[]> {
  const { drawnSample } = await lib("lettering-sample.mjs");
  const { drawRoute, OFFERED } = await lib("logo-routes.mjs");
  const { makeKit } = await lib("logo-kit.mjs");
  const route = drawnSample({ mark: OFFERED[0].id, font: "inter",
    layout: "side", palette: { ground: "#fbf8f1", ink: "#1f2a1c",
      primary: "#556b2f", secondary: "#c8a24a", accent: "#8b3a2b" },
    name: "r", idea: "i", story: "s",
    headline: { en: "a", ar: "ب" } }, sheet);
  route.svg = drawRoute(route, "Zaytoon Cafe");
  const kit = await makeKit(route, sheet);
  return kit.files.map((f: { path: string }) => f.path);
}

const WORDS = "Stamp, reading exactly: Zaytoon Cafe LLC | "
  + "مقهى زيتون ذ.م.م | No. 1184357 | "
  + "Dubai Department of Economy and Tourism";
const FOUR = ["rect-black", "rect-blue", "round-black", "round-blue"]
  .map((n) => `stamp/stamp-${n}.svg`);
const stamps = (p: string[]) => p.filter((f) => f.startsWith("stamp/"));

describe("the stamp of a logo order", () => {
  it("is made on the client's yes, with every file in both languages",
    async () => {
      const { state, yes } = await intake({ stampYes: "yes" });
      expect(yes.ok, JSON.stringify(yes)).toBe(true);
      expect(state.deliverables?.list).toContain(WORDS);
      expect(state.turns.at(-1)?.text).toContain(WORDS);
      const sheet = sheetOf(state, "hospitality");
      expect(sheet["stampWording"]).toEqual({ en: "Zaytoon Cafe LLC",
        ar: "مقهى زيتون ذ.م.م" });
      expect(sheet["about"]).toMatchObject({ ar: ARABIC["aboutAr"] });
      expect(sheet["services"]).toEqual([
        { en: "Coffee", ar: "قهوة مختصة" },
        { en: "Breakfast", ar: "فطور إماراتي" }]);
      const paths = await kitPaths(sheet);
      expect(stamps(paths).sort()).toEqual(FOUR);
      expect(paths).not.toContain("stamp-waits.txt");
      // every file printed in a language, made in both
      for (const lang of ["en", "ar"]) {
        expect(paths).toEqual(expect.arrayContaining([
          `print/letterhead-${lang}.pdf`,
          `letterhead/letterhead-${lang}.docx`, `deck/deck-${lang}.pptx`]));
      }
    }, 240_000);

  it("is not payable while its words are unanswered", async () => {
    const { yes } = await intake({ stampYes: "" });
    expect(yes.ok).toBe(false);
  });

  it("waits when refused, the order goes on and the kit says so",
    async () => {
      const { state, yes } = await intake({ stampYes: "no" });
      expect(yes.ok, JSON.stringify(yes)).toBe(true);
      expect(state.turns.at(-1)?.text).toContain("not in this delivery");
      const paths = await kitPaths(sheetOf(state, "hospitality"));
      expect(stamps(paths)).toEqual([]);
      expect(paths).toContain("stamp-waits.txt");
    }, 240_000);

  it("is never cleared without the approved line", async () => {
    const { state } = await intake({ stampYes: "yes" });
    expect(sheetOf(state, "hospitality", [])["wordingCleared"])
      .toBeUndefined();
  });
});

describe("before payment", () => {
  const SAID = "Before you pay: a health business needs to state";

  it.each([["unanswered", ""], ["refused", "no"]])(
    "holds a health order while its statement is %s",
    async (_, wordingApproved) => {
      const { held, yes } = await intake({ stampYes: "yes",
        wordingApproved }, "health");
      expect(held).toContain(SAID);
      expect(yes.ok).toBe(false);
      if (!yes.ok) expect(yes.message).toContain(SAID);
    });

  it("takes a health order with the statement; its kit is allowed",
    async () => {
      const { state, yes } = await intake({ stampYes: "yes",
        wordingApproved: "yes" }, "health");
      expect(yes.ok, JSON.stringify(yes)).toBe(true);
      expect(sheetGaps(parseSheet(sheetOf(state, "health")))).toEqual([]);
      expect(sheetGaps(parseSheet(sheetOf(state, "health", []))).join())
        .toContain("has not stated");
    });

  it.each([["language", "arabic"], ["names", "مقهى زيتون"]])(
    "holds an Arabic-only logo (%s)", async (field, value) => {
      const { held, yes } = await intake({ [field]: value });
      expect(held).toContain("name in English");
      expect(yes.ok).toBe(false);
      if (!yes.ok) expect(yes.message).toContain("name in English");
    });
});

describe("the Arabic lines, before payment", () => {
  it.each([["aboutAr", "the description of your business"],
    ["servicesAr", "each of your services"], ["addressAr", "your address"],
    ["authorityAr", "the licensing authority"]])(
    "holds an order without %s, naming the line", async (field, line) => {
      const { held, yes } = await intake({ [field]: "" });
      const said = `your files print ${line} in Arabic`;
      expect(held).toContain(said);
      expect(yes.ok).toBe(false);
      if (!yes.ok) expect(yes.message).toContain(said);
    });

  it("never takes an Arabic line the client did not write", async () => {
    const { yes } = await intake({}, "hospitality",
      { ...ARABIC, aboutAr: "" });
    expect(yes.ok).toBe(false);
    if (!yes.ok) expect(yes.message).toContain("print the description");
  });

  it("asks one Arabic name for each service", async () => {
    const { yes } = await intake({ servicesAr: "قهوة مختصة" });
    expect(yes.ok).toBe(false);
    if (!yes.ok) expect(yes.message).toContain("each of your services");
  });

  it("asks the Arabic of a legal name given in English", async () => {
    const { yes } = await intake({ legalName: "Zaytoon Cafe LLC" });
    expect(yes.ok).toBe(false);
    if (!yes.ok) expect(yes.message).toContain("print your legal name");
  });

  it("asks nothing Arabic of an English order", async () => {
    const { yes } = await intake({ language: "english",
      aboutAr: "", servicesAr: "", addressAr: "", authorityAr: "" });
    expect(yes.ok, JSON.stringify(yes)).toBe(true);
  });
});

describe("what the approved list may promise", () => {
  it("drops the agent's stamp lines when the stamp waits", () => {
    expect(marketingLogoUnstamped(["Company stamp",
      "Logo, business cards and company stamp",
      "A rubber stamp, round and rectangular", "Letterhead"]))
      .toEqual(["Logo, business cards", "Letterhead"]);
  });

  it.each([
    ["Company stamp, business cards and letterhead",
      "Business cards and letterhead"],
    ["Business cards, letterhead and stamp artwork",
      "Business cards, letterhead"],
    ["A round company stamp and e-mail signature", "E-mail signature"],
    ["ختم الشركة وبطاقات العمل والترويسة", "بطاقات العمل والترويسة"],
    ["بطاقات العمل وختم الشركة", "بطاقات العمل"],
    ["Business cards with stamp space", "Business cards"],
    ["Cards with space for a company stamp, letterhead",
      "Cards, letterhead"],
    ["Logo, stamp, and letterhead", "Logo and letterhead"],
  ])("takes only the stamp out of %s", (line, kept) => {
    expect(marketingLogoUnstamped([line])).toEqual([kept]);
  });

  it("says why a stamp line too long to show waits", () => {
    const floor = { names: "Zaytoon Cafe", stampYes: "yes",
      licenceNumber: `1184357, ${"Department ".repeat(30)}` };
    const [said] = marketingLogoLines(floor, ["en"], undefined, () => true);
    expect(said).toContain("too long to show whole");
    expect(marketingLogoStampWaits([said!])).toBe(true);
    expect(marketingLogoOwnList([said!, "Letterhead"]))
      .toEqual(["Letterhead"]);
  });

  it("asks again for an Arabic line that is mostly Latin", async () => {
    const { yes } = await intake({
      aboutAr: "We clean homes in Dubai نحن" });
    expect(yes.ok).toBe(false);
    if (!yes.ok) expect(yes.message).toContain("in Arabic");
  });

  it("never clears a stamp line too long to be shown whole", () => {
    const floor = { names: "Zaytoon Cafe", licenceNumber:
      `1184357, ${"Department ".repeat(30)}` };
    expect(marketingStampLine(floor, ["en"])).toBeUndefined();
  });

  it("never clears a stamp without the Arabic it would draw", () => {
    const floor = { names: "Zaytoon Cafe",
      licenceNumber: "1184357, DET" };
    expect(marketingStampLine(floor, ["en", "ar"])).toBeUndefined();
  });

  it.each(["ثنائي اللغة", "العربية والإنكليزية"])(
    "reads %s as both languages", async (said) => {
      expect(languagesAsked(said)).toEqual(["en", "ar"]);
      // the line itself takes the names the agent records for it (5dq)
      const { state, yes } = await intake({ stampYes: "yes" });
      expect(yes.ok, JSON.stringify(yes)).toBe(true);
      expect(state.deliverables?.list).toContain(WORDS);
    });
});
