// A logo order from the intake chat to the kit's files: the stamp is
// made only on the client's yes to its exact words, a health business
// states its wording before paying, and an Arabic-only name is held
// before payment. The chat and the kit are the real code.
import path from "node:path";
import { pathToFileURL } from "node:url";
import { describe, expect, it } from "vitest";
import { marketingChatKey } from "@payroll/contract";
import { parseSheet } from "../../business-kit/src/types";
import { sheetGaps } from "../../business-kit/src/gate";
import {
  BRIEF, CLIENT, chatRig,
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
  usages: "cards, stamp", language: "both English and Arabic",
  approver: "Salma only, within a day", files: "print and screen",
  launch: "1 February",
  legalName: "Zaytoon Cafe LLC / مقهى زيتون ذ.م.م",
  publicAddress: "Warehouse 4, Street 8, Al Quoz 3, Dubai",
  publicPhone: "+971 4 555 0182", publicEmail: "hello@zaytoon.example",
  about: "Slow-roasted coffee and breakfast.",
  services: "Coffee, Breakfast",
  licenceNumber: "1184357, Dubai Department of Economy and Tourism",
  licence: "Yes, the names match" };
const LIST = ["Logo in English and Arabic", "Business cards"];
// a kit from the intake is English only today: the sheet has no Arabic
// line for the about text, services or address
const EN = { language: "English only" };

async function intake(more: Record<string, string> = {},
  sector = "hospitality") {
  const floor = Object.entries({ ...ANSWERS, ...more })
    .filter(([, v]) => v !== "")
    .map(([field, value]) => ({ field, value }));
  const turn = { say: `Shall we? We deliver: ${LIST.join(", ")}.`, floor,
    sector: { words: "A small business in Dubai.", id: sector },
    brief: BRIEF, benchmarks: [{ url: "https://example.com/cakes",
      like: "calm" }], assets: { copy: true, photos: false, logo: false },
    deliverables: LIST, ready: true };
  const rig = await chatRig([() => ({ say: "Tell me." }), () => turn]);
  const s = await rig.chat.start({ client: CLIENT, order: "o-1",
    service: "logo-identity" });
  if (!s.ok) throw new Error(`start: ${s.message}`);
  const ref = marketingChatKey(CLIENT, "logo-identity");
  const r = await rig.chat.reply(ref, "Here is everything.");
  const yes = await rig.chat.confirm(ref, "yes");
  const state = r.ok ? r.state : undefined;
  return { state: state!, held: r.ok ? "" : r.message, yes,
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
  it("is made on the client's yes to its exact words", async () => {
    const { state, yes } = await intake({ ...EN, stampYes: "yes" });
    expect(yes.ok, JSON.stringify(yes)).toBe(true);
    const words = "Stamp, reading exactly: Zaytoon Cafe LLC | No. 1184357"
      + " | Dubai Department of Economy and Tourism";
    expect(state.deliverables?.list).toContain(words);
    expect(state.turns.at(-1)?.text).toContain(words);
    const sheet = sheetOf(state, "hospitality");
    expect(sheet["stampWording"]).toEqual({ en: "Zaytoon Cafe LLC" });
    const paths = await kitPaths(sheet);
    expect(stamps(paths).sort()).toEqual(FOUR);
    expect(paths).not.toContain("stamp-waits.txt");
  }, 240_000);

  it("shows and stamps the Arabic name of a bilingual order", async () => {
    const { state, yes } = await intake({ stampYes: "yes" });
    expect(yes.ok, JSON.stringify(yes)).toBe(true);
    expect(state.deliverables?.list).toContain(WORDS);
    const sheet = sheetOf(state, "hospitality");
    expect(sheet["stampWording"]).toEqual({ en: "Zaytoon Cafe LLC",
      ar: "مقهى زيتون ذ.م.م" });
    const { stampFiles } = await lib("logo-stamp.mjs");
    expect(stampFiles(sheet).map((f: { path: string }) => f.path).sort())
      .toEqual(FOUR);
  });

  it.each([["unanswered", ""], ["refused", "no"]])(
    "waits when %s, the order goes on and the kit says so",
    async (_, stampYes) => {
      const { state, yes } = await intake({ ...EN, stampYes });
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

  it.each([["language", "Arabic only"], ["names", "مقهى زيتون"]])(
    "holds an Arabic-only logo (%s)", async (field, value) => {
      const { held, yes } = await intake({ [field]: value });
      expect(held).toContain("name in English");
      expect(yes.ok).toBe(false);
      if (!yes.ok) expect(yes.message).toContain("name in English");
    });
});
