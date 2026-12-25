// A logo order from the form's answers to the delivered folder: the real
// chat, sheet, kit maker, gates, approval step and zip. Stood in: the
// drawn logo and the agents' words only (no model is called). Every item
// sold is a real file that opens, and the guide names nothing absent.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { describe, expect, it } from "vitest";
import { marketingChatKey } from "@payroll/contract";
import { BRIEF, CLIENT, chatRig }
  from "../../marketing/tests/marketing/services/intake-chat-kit";
import { logoSheet, type Asked } from "../src/logo-sheet";

const lib = (f: string) => import(pathToFileURL(path.resolve(
  import.meta.dirname, "../../../tools/lib", f)).href);
const { languagesAsked } = await lib("social-languages.mjs") as
  { languagesAsked: Asked };
const { makers, orderStore, listKit } = await lib("logo-run.mjs");
const { standInRoutes } = await lib("logo-standin-routes.mjs");
const { standInGuide, standInSymbols } = await
  lib("logo-symbol-sample.mjs");
const { kitFileFaults } = await lib("logo-open.mjs");

const BASE: Record<string, string> = {
  contact: "Salma Al Mansoori, owner, salma@zaytoon-cafe-dubai.com",
  offer: "Coffee and Emirati breakfast in Al Quoz.",
  goal: "Look warm and premium.", whyUs: "Slow-roasted beans.",
  feel: "Warm, hand-made.", names: "Zaytoon Cafe / مقهى زيتون",
  usages: "cards, stamp", approver: "Salma only, within a day",
  files: "print and screen", launch: "1 February",
  legalName: "Zaytoon Cafe LLC / مقهى زيتون ذ.م.م",
  publicAddress: "Warehouse 4, Street 8, Al Quoz 3, Dubai",
  publicPhone: "+971 4 555 0182",
  publicEmail: "hello@zaytoon-cafe-dubai.com",
  website: "https://zaytoon-cafe-dubai.com",
  about: "Slow-roasted coffee and breakfast.",
  services: "Coffee, Breakfast",
  licenceNumber: "1184357, Dubai Department of Economy and Tourism",
  stampYes: "yes", licence: "Yes, the names match",
  cardPeople: "Salma Al Mansoori, Founder, +971 50 555 0101, "
    + "salma@zaytoon-cafe-dubai.com; Omar Haddad, Head barista",
  cardQr: "yes", cardSize: "yes" };
const ARABIC: Record<string, string> = {
  aboutAr: "قهوة محمصة على مهل وفطور إماراتي",
  servicesAr: "قهوة مختصة، فطور إماراتي",
  addressAr: "مستودع ٤، شارع ٨، القوز ٣، دبي",
  authorityAr: "دائرة الاقتصاد والسياحة بدبي",
  cardPeopleAr: "سلمى المنصوري، المؤسسة؛ عمر حداد، رئيس معدي القهوة" };
const LIST = ["Logo files", "Business cards", "E-mail signatures",
  "Company stamp", "Letterhead", "Presentation"];

/** The form: the client's answers through the real intake chat. */
async function form(answers: Record<string, string>) {
  const floor = Object.entries(answers).filter(([, v]) => v)
    .map(([field, value]) => ({ field, value }));
  const turn = { say: `Shall we? We deliver: ${LIST.join(", ")}.`, floor,
    sector: { words: "A small business in Dubai.", id: "food-drink" },
    brief: BRIEF, benchmarks: [{ url: "https://example.com/cakes",
      like: "calm" }], assets: { copy: true, photos: false, logo: false },
    deliverables: LIST, ready: true };
  const rig = await chatRig([() => ({ say: "Tell me." }), () => turn]);
  const s = await rig.chat.start({ client: CLIENT, order: "o-1",
    service: "logo-identity" });
  if (!s.ok) throw new Error(`start: ${s.message}`);
  const ref = marketingChatKey(CLIENT, "logo-identity");
  const r = await rig.chat.reply(ref, ["Here is everything.",
    ...Object.keys(ARABIC).flatMap((k) => answers[k] ?? [])].join("\n"));
  const yes = await rig.chat.confirm(ref, "yes");
  return { state: r.ok ? r.state : undefined,
    held: r.ok ? "" : r.message, yes };
}

/** The order made from those answers; the zip's paths and the folder. */
async function delivered(answers: Record<string, string>) {
  const { state, yes, held } = await form(answers);
  expect(yes.ok, `${held} ${JSON.stringify(yes)}`).toBe(true);
  // the form's own sector, as the chat recorded it
  const made = logoSheet({ sector: state!.sector,
    approved: state!.deliverables!.list, floor: Object.fromEntries(
      Object.entries(state!.floor).map(([k, v]) => [k, v.value])),
    confirmedAt: "2026-12-24T03:00:00Z" }, languagesAsked);
  if (!made.ok) throw new Error(made.missing.join(", "));
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "logo-order-"));
  const st = orderStore(dir);
  st.put("sheet.json", made.sheet);
  st.put("brief.json", made.brief);
  const at = "2026-12-24T03:00:00Z";
  st.put("events.json", ["paid", "picked"].map((kind) => ({ kind, at })));
  const m = makers({ st, symbols: standInSymbols(standInGuide(dir)),
    ask: async () => JSON.stringify(standInRoutes(1)),
    readBack: async () => made.sheet.tradeName.en,
    seatAsk: async (q: { kind: string }) => q.kind === "consult"
      ? { stance: "approve", reasons: ["stand-in"] }
      : { verdict: "approve", reasons: ["stand-in"] } });
  const routes = await m.routes("c", "o", 1);
  expect(routes.ok, routes.message).toBe(true);
  st.put("pick.json", { concept: st.get("sets.json")[0].routes[0].id });
  for (const step of ["kit", "gates", "deliver"]) {
    const r = await m[step]("c", "o");
    expect(r.ok, `${step}: ${r.message}`).toBe(true);
  }
  const sent = st.get("delivery/listing.json").files as
    { path: string; bytes: number }[];
  return { dir, sent, files: listKit(dir) as
    { path: string; bytes: Buffer }[], list: state!.deliverables!.list };
}

const SLUG = "zaytoon-cafe";
const sold = (langs: string[], back: string) => [
  `logo/svg/${SLUG}-horizontal-colour.svg`,
  `print/card-1-front-en.pdf`, `print/card-1-back-${back}.pdf`,
  `print/card-2-front-en.pdf`, `print/card-2-back-${back}.pdf`,
  "signature/email-signature-1.html", "signature/email-signature-2.html",
  "stamp/stamp-round-blue.svg", "stamp/stamp-round-black.svg",
  "stamp/stamp-rect-blue.svg", "stamp/stamp-rect-black.svg",
  ...langs.flatMap((l) => [`letterhead/letterhead-${l}.docx`,
    `print/letterhead-${l}.pdf`, `deck/deck-${l}.pptx`,
    `template/card-template-${l}.svg`]),
  "guide/index.html", "README.txt"];

async function check(got: Awaited<ReturnType<typeof delivered>>,
  wanted: string[]) {
  const have = new Map(got.sent.map((f) => [f.path, f.bytes]));
  expect(wanted.filter((p) => !have.get(p))).toEqual([]);
  expect(got.sent.filter((f) => !f.bytes).map((f) => f.path)).toEqual([]);
  expect(await kitFileFaults(got.files)).toEqual([]);
  const guides = got.sent.filter((f) => f.path.endsWith("index.html"));
  for (const g of guides) {
    // read as the client gets it: out of the zip itself
    const text = execFileSync("unzip", ["-p", path.join(got.dir,
      "delivery", "logo-kit.zip"), g.path], { encoding: "utf8" });
    const named = text.match(new RegExp("\\b(?:logo|print|signature|stamp"
      + "|template|deck|letterhead|card|vcard)\\/[\\w./-]*", "g")) ?? [];
    expect(named.filter((n) => ![...have.keys()].some((p) =>
      p.startsWith(n.replace(/\.$/, ""))))).toEqual([]);
    expect(text).not.toMatch(/85 ?[x×] ?55/);
  }
  const ar = got.files.filter((x) => x.path.endsWith("template-ar.svg"));
  for (const f of ar) {
    // a phone number is never turned round by the Arabic face
    expect(f.bytes.toString("utf8"))
      .toMatch(/id="phone"[^>]*direction="ltr"/);
  }
  const listed = got.list.join("\n");
  expect(listed).toContain("e-mail signature for: Salma Al Mansoori");
  expect(listed).toContain("e-mail signature for: Omar Haddad");
}

describe("a logo order from the form to the delivered folder", () => {
  it("English and Arabic: everything sold is in it", async () => {
    const got = await delivered({ ...BASE, ...ARABIC,
      language: "both English and Arabic" });
    await check(got, sold(["en", "ar"], "ar").concat(
      "guide/ar/index.html"));
  }, 600_000);

  it("English only, two faces: everything sold is in it", async () => {
    const got = await delivered({ ...BASE, language: "English only",
      cardFaces: "two faces" });
    await check(got, sold(["en"], "en"));
    expect(got.sent.filter((f) => /-ar\./.test(f.path))).toEqual([]);
  }, 600_000);
});

describe("what is asked before payment", () => {
  const holds = async (more: Record<string, string>) => {
    const { yes, held } = await form({ ...BASE, language: "English only",
      cardFaces: "one face", ...more });
    return yes.ok ? "" : `${held} ${yes.message}`;
  };

  it("passes when everything is answered", async () => {
    expect(await holds({})).toBe("");
  });

  it.each([
    [{ cardPeople: "" }, "name at least one person"],
    [{ cardPeople: "Salma Al Mansoori" }, "name at least one person"],
    [{ cardFaces: "" }, "one face or two"],
    [{ cardQr: "" }, "Yes or no"],
    [{ website: "" }, "a QR code needs your website"],
    [{ cardSize: "" }, "Do you approve that size"],
    [{ cardSize: "85 x 55" }, "another size is not made yet"],
  ])("holds %j", async (more, said) => {
    expect(await holds(more as Record<string, string>)).toContain(said);
  });

  it("asks for people run together to be set apart", async () => {
    expect(await holds({ cardPeople: "A One, Owner B Two, Chef" }))
      .toContain("; between people");
  });

  it("says three names are included when four are given", async () => {
    const { state } = await form({ ...BASE, language: "English only",
      cardFaces: "one face",
      cardPeople: "A One, Owner; B Two, Chef; C Three, Host; D Four, Cook"
    });
    const list = state!.deliverables!.list;
    expect(list.filter((l) => l.startsWith("Business card and")))
      .toHaveLength(3);
    expect(list.join("\n")).toContain("Three names are included");
  });
});
