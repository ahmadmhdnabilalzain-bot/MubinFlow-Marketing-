// The business kit: every item built from one signed data sheet and
// one signed identity, checked as written, listed in a manifest.
// Nothing is written unless every check passes, and nothing is
// spent: this code calls no paid service.
import { createHash } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { type Check, type Identity, buildKit, parseIdentity }
  from "@payroll/marketing-brand-kit";
import { arabicLines, label, type ArabicLine } from "./labels";
import { allText } from "./content";
import { arabicCheck, colourCheck, glyphCheck, heldValues, insideCheck,
  linkCheck, secretCheck } from "./checks";
import { identityGaps } from "./design";
import { deckPptx } from "./pptx-out";
import { type Logo, letterheadDocx, profileDocx } from "./docx-out";
import { docxCheck, pdfCheck, pptxCheck, signatureCheck, vcardCheck }
  from "./file-checks";
import { type View, viewOf } from "./gate";
import { type Made, cardQr, cardRecs, cards, letterheads } from
  "./kit-print";
import type { Rec } from "./print";
import { profilePages, profilePdf } from "./profile-pdf";
import { installGuide, sigRecs, signature } from "./signature";
import type { SurfRec } from "./surface-rec";
import { KitRefused, type DataSheet, type Lang, parseSheet } from "./types";
import { vcard } from "./vcard";
import { cardPage, cardRecOf, nfcRecord } from "./card-page";
import { cardPageCheck } from "./card-check";
import { readZip, textOf } from "./zip";
import { qrPrintCheck } from "./print-scan";
import { mm } from "./page";
import { type FormRequest, formFiles } from "./kit-forms";
import { htmlCards, htmlLetterheads, htmlProfiles, htmlWriterProblem }
  from "./kit-html";

export type Writer = "html" | "classic";
export type Input = { identity: unknown; sheet: unknown;
  logo?: boolean; langs?: Lang[]; front?: Lang;
  /** "html" (default) sets profile, cards and letterheads as HTML and
   *  CSS; "classic" keeps the outline writer. */
  writer?: Writer; forms?: FormRequest[];
  /** A JPEG for the deck's title slide and the profile's cover. */
  photo?: Buffer;
  /** A second JPEG, the strip at the foot of the profile page. */
  detail?: Buffer };
export type BusinessKit = { files: Made[]; checks: Check[];
  manifest: string; held: string[]; arabic: ArabicLine[] };

const sha = (b: Buffer) => createHash("sha256").update(b).digest("hex");

function views(sheet: DataSheet, langs: Lang[], first: string[]): View[] {
  const reasons: string[] = [...first], out: View[] = [];
  for (const l of langs) {
    try { out.push(viewOf(sheet, l)); } catch (e) {
      if (e instanceof KitRefused) reasons.push(...e.reasons); else throw e;
    }
  }
  if (reasons.length) throw new KitRefused([...new Set(reasons)]);
  return out;
}

function logoFor(id: Identity, lang: Lang): Logo | undefined {
  const k = buildKit(id);
  const w = id.pngWidths[0]!;
  const name = lang === "ar" ? "arabic" : "horizontal";
  const f = k.files.find((x) => x.path ===
    `png/${id.slug}-${name}-colour-${w}.png`);
  if (!f) return undefined;
  const px = f.bytes.readUInt32BE(16), py = f.bytes.readUInt32BE(20);
  return { bytes: f.bytes, w: 150, h: Math.round(150 * py / px) };
}

async function classicProfile(id: Identity, v: View,
  date: string): Promise<Made> {
  const l = v.lang, pages = profilePages(id, v);
  const pdf = await profilePdf(id, v, date);
  return { path: `profile/profile-${l}.pdf`, bytes: pdf, checks: [
    await pdfCheck(`profile-${l}`, pdf, pages.length, mm(210), mm(297)),
    insideCheck(`profile-${l}-fit`, pages.slice(1), mm(18)),
    colourCheck(id, pages)] };
}

async function editionFiles(id: Identity, v: View, held: string[],
  logo?: Logo, photo?: Buffer): Promise<Made[]> {
  const l = v.lang, out: Made[] = [];
  const must = [v.name, v.about.split(" ")[0]!];
  const docx = await profileDocx(id, v, logo);
  const dx = docxCheck(`profile-${l}`, docx, l, must);
  out.push({ path: `profile/profile-${l}.docx`, bytes: docx, checks: [dx,
    secretCheck(`profile-${l}.docx`, textOf(readZip(docx)), held)] });
  const lh = await letterheadDocx(id, v, logo);
  out.push({ path: `letterhead/letterhead-${l}.docx`, bytes: lh,
    checks: [docxCheck(`letterhead-${l}`, lh, l, [v.name])] });
  const deck = await deckPptx(id, v, logo, photo ? { photo } : {});
  out.push({ path: `deck/deck-${l}.pptx`, bytes: deck, checks: [
    pptxCheck(`deck-${l}`, deck, l, [v.name]),
    secretCheck(`deck-${l}.pptx`, textOf(readZip(deck)), held)] });
  return out;
}

function contactFiles(id: Identity, en: View, ar: View | undefined,
  sheet: DataSheet, held: string[]): Made[] {
  const out: Made[] = [];
  en.people.forEach((p, i) => {
    const n = i + 1;
    const html = signature(id, en, ar, i, sheet.logoUrl);
    const names = [p.name, ...(ar?.people[i] ? [ar.people[i]!.name] : [])];
    out.push({ path: `signature/email-signature-${n}.html`,
      bytes: Buffer.from(html), checks: [signatureCheck(`sig-${n}`, html,
        names), secretCheck(`sig-${n}`, html, held)] });
    for (const v of [en, ...(ar ? [ar] : [])]) {
      const page = cardPage(id, v, en, ar, i), pn = v.people[i]!.name;
      out.push({ path: `card/${n}-${v.lang}.html`, bytes: Buffer.from(page),
        checks: [cardPageCheck(`${n}-${v.lang}`, page, v.lang, [pn]),
          secretCheck(`card-${n}-${v.lang}`, page, held)] });
    }
    out.push({ path: `nfc/${n}.json`, checks: [], bytes: Buffer.from(
      nfcRecord(en, ar, i)) });
    const vc = vcard(en, ar, i);
    out.push({ path: `vcard/${n}.vcf`, bytes: Buffer.from(vc),
      checks: [vcardCheck(`vcard-${n}`, vc, names),
        secretCheck(`vcard-${n}`, vc, held)] });
  });
  if (en.people.length) out.push({ path: "signature/install.txt",
    bytes: Buffer.from(installGuide(en.name)), checks: [] });
  return out;
}

function textChecks(id: Identity, vs: View[], held: string[]): Check[] {
  const lines = vs.flatMap((v) => [...allText(v),
    ...v.people.flatMap((p) => [p.name, p.title])]);
  return [glyphCheck(id, lines), arabicCheck(id, lines),
    ...vs.map(linkCheck), secretCheck("text", lines.join("\n"), held)];
}

async function cardFiles(id: Identity, en: View, ar: View, inp: Input,
  notes: string[], html?: { held: string[]; date: string }):
  Promise<Made[]> {
  const front = inp.front === "ar" ? ar : en;
  const back = front === ar ? en : ar;
  const plan = cardQr(front);
  const made = html ?
    await htmlCards(id, front, back, plan, html.held, html.date) :
    await cards(id, front, back, plan, notes);
  if (plan) await readBack(made, plan.qr.text);
  return [...(plan ? [plan.svg] : []), ...made];
}

/** Every finished card back carries a code that reads as the address. */
async function readBack(made: Made[], address: string): Promise<void> {
  for (const f of made) {
    const card = /^print\/(card-\d+-back-[\w-]+)\.pdf$/.exec(f.path)?.[1];
    if (card) f.checks.push(await qrPrintCheck(card, f.bytes, address));
  }
}

/** The records of every card face of a signed sheet, front then back
 * for each person (LEDGER 4tb): what the card gates read. */
export function cardRecords(id: Identity, sheet: DataSheet):
  { front: Rec; back: Rec }[] {
  const vs = views(sheet, ["en", "ar"], []);
  const en = vs.find((v) => v.lang === "en")!;
  const ar = vs.find((v) => v.lang === "ar")!;
  return cardRecs(id, en, ar, cardQr(en));
}

/** The records of the digital card pages and the email signatures of a
 * signed sheet, one entry per person: English then Arabic (LEDGER 4tb;
 * the card gates read them). */
export function surfaceRecords(id: Identity, sheet: DataSheet):
  { digital: SurfRec[][]; signature: SurfRec[][] } {
  const vs = views(sheet, ["en", "ar"], []);
  const en = vs.find((v) => v.lang === "en")!;
  const ar = vs.find((v) => v.lang === "ar")!;
  return { digital: en.people.map((_, i) => [cardRecOf(id, en, i),
    cardRecOf(id, ar, i)]),
  signature: en.people.map((_, i) => sigRecs(id, en, ar, i,
    sheet.logoUrl)) };
}

/** Every file of the kit, by the writer asked for. */
async function madeFiles(id: Identity, sheet: DataSheet, vs: View[],
  inp: Input, held: string[], notes: string[]): Promise<Made[]> {
  const date = sheet.signed!.on, files: Made[] = [];
  const problem = inp.writer === "classic" ? null :
    await htmlWriterProblem();
  const useHtml = inp.writer !== "classic" && !problem;
  if (problem) notes.push("classic writer used: the HTML writer could " +
    `not run on this machine (${problem})`);
  else if (useHtml) notes.push("HTML writer: profile, cards and " +
    "letterheads are RGB with 3 mm bleed and crop marks; no CMYK file");
  const en = vs.find((v) => v.lang === "en"), ar = vs.find(
    (v) => v.lang === "ar");
  for (const v of vs) {
    files.push(...await editionFiles(id, v, held, inp.logo === false ?
      undefined : logoFor(id, v.lang), inp.photo));
    if (!useHtml) files.push(await classicProfile(id, v, date));
  }
  if (useHtml) files.push(...await htmlProfiles(id, vs, held, date,
    inp.photo, inp.detail),
    ...await htmlLetterheads(id, vs, held, date));
  else files.push(...await letterheads(id, vs, notes));
  if (en) files.push(...contactFiles(id, en, ar, sheet, held));
  if (en && ar) files.push(...await cardFiles(id, en, ar, inp, notes,
    useHtml ? { held, date } : undefined));
  if (inp.forms?.length) files.push(...await formFiles(id, sheet, vs,
    inp.forms, held));
  return files;
}

/** Build the kit, or throw KitRefused with every reason at once. */
export async function buildBusinessKit(inp: Input): Promise<BusinessKit> {
  const id = parseIdentity(inp.identity);
  const sheet = parseSheet(inp.sheet);
  const langs = inp.langs ?? ["en", "ar"];
  const vs = views(sheet, langs, langs.flatMap((l) => identityGaps(id, l)));
  const held = heldValues(sheet);
  const checks = textChecks(id, vs, held), files: Made[] = [];
  const notes: string[] = [];
  files.push(...await madeFiles(id, sheet, vs, inp, held, notes));
  checks.push(...files.flatMap((f) => f.checks));
  const bad = checks.filter((c) => !c.ok);
  if (bad.length) throw new KitRefused(bad.flatMap((c) =>
    c.detail.map((d) => `${c.name}: ${d}`)));
  const arabic = arabicLines(vs.filter((v) => v.lang === "ar")
    .flatMap((v) => [...allText(v), ...v.people.flatMap(
      (p) => [p.name, p.title])]), "client");
  arabic.push(...arabicLines([label("saveContact", "ar"),
    label("scanToSave", "ar")], "label"));
  return finish(sheet, files, checks, vs, arabic, notes);
}

function finish(sheet: DataSheet, files: Made[], checks: Check[],
  vs: View[], arabic: ArabicLine[], notes: string[]): BusinessKit {
  const held = [...new Set(vs.flatMap((v) => v.held))];
  files.push({ path: "data-sheet.json", checks: [], bytes: Buffer.from(
    JSON.stringify(sheet, null, 2) + "\n") });
  const manifest = JSON.stringify({ kit: "business-kit",
    signedBy: sheet.signed!.by, signedOn: sheet.signed!.on,
    notice: "The agency laid out what the client supplied. The client " +
      "is responsible for what the files say and for what the licence " +
      "allows. No claim of compliance, certification or regulator " +
      "acceptance is made.",
    held, notes, arabicLines: arabic, files: files.map((f) => ({
      path: f.path, bytes: f.bytes.length, sha256: sha(f.bytes),
      checks: f.checks.map((c) => c.name) })),
    checks: checks.map((c) => ({ name: c.name, ok: c.ok })) }, null, 2) +
    "\n";
  return { files, checks, manifest, held, arabic };
}

export function writeBusinessKit(kit: BusinessKit, dir: string): void {
  for (const f of kit.files) {
    const p = join(dir, f.path);
    mkdirSync(dirname(p), { recursive: true });
    writeFileSync(p, f.bytes);
  }
  writeFileSync(join(dir, "manifest.json"), kit.manifest);
}
