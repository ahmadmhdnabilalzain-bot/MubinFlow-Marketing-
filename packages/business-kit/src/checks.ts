// Checks on what is handed on: fonts, Arabic shaping, colours, fit,
// links, secrets. Each returns a brand-kit Check. A kit is written
// only when every check passes; a failure names what to fix.
import { plain } from "./plain";
import { type Check, type Identity, shape, loadRegistry }
  from "@payroll/marketing-brand-kit";
import { type Tokens, tokensOf } from "./design";
import type { View } from "./gate";
import { type Page } from "./page";
import { bbox_ } from "./page-geom";
import { runs } from "./typeset";
import { telUri } from "./vcard";
import type { DataSheet } from "./types";

export const done = (name: string, bad: string[],
  good: string[] = []): Check =>
  ({ name, ok: bad.length === 0, detail: bad.length ? bad : good });

const fontFor = (t: Tokens, arabic: boolean): string | undefined =>
  arabic ? t.body.arabic : t.body.latin;

/** Every character has a glyph in the font it is set in. */
export function glyphCheck(id: Identity, lines: string[]): Check {
  const t = tokensOf(id), bad: string[] = [];
  for (const ln of lines) {
    for (const r of runs(ln)) {
      const f = fontFor(t, r.arabic);
      if (!f) { bad.push(`no font for "${r.text}"`); continue; }
      const s = shape(f, r.text);
      if (s.glyphIds.includes(0)) bad.push(`"${r.text}" has no glyph in ${f}`);
    }
  }
  return done("fonts-glyphs", bad, [`${lines.length} lines`]);
}

/** Arabic runs are joined (contextual forms) and run right to left. */
export function arabicCheck(id: Identity, lines: string[]): Check {
  const t = tokensOf(id), bad: string[] = [];
  for (const ln of lines) {
    for (const r of runs(ln).filter((x) => x.arabic)) {
      const letters = [...r.text].filter((c) => /[ء-ي]/.test(c));
      if (letters.length < 2 || !t.body.arabic) continue;
      const s = shape(t.body.arabic, r.text);
      const joined = s.glyphIds.some((g, i) => g !== s.nominalIds[i]);
      if (s.direction !== "rtl" || !joined) {
        bad.push(`"${r.text}" is not shaped right to left with joins`);
      }
    }
  }
  return done("arabic-shaping", bad, ["joined, right to left"]);
}

export function allowedColours(id: Identity): Set<string> {
  return new Set([...id.palette.map((c) => c.hex.toUpperCase()),
    "#000000", "#FFFFFF"]);
}

/** Every fill is a palette colour, black or white. */
export function colourCheck(id: Identity, pages: Page[]): Check {
  const ok = allowedColours(id), bad = new Set<string>();
  for (const p of pages) for (const i of p.items) {
    if (!ok.has(i.hex.toUpperCase())) bad.add(i.hex);
  }
  return done("colours-in-palette", [...bad].map(
    (h) => `${h} is not in the palette`), ["palette only"]);
}

/** Ink stays inside the margin box; wide bands and rules are skipped. */
export function insideCheck(name: string, pages: Page[], margin: number):
  Check {
  const bad: string[] = [];
  pages.forEach((p, n) => {
    for (const it of p.items) {
      const b = bbox_(it.cmds);
      if (!b) continue;
      if (b.x1 - b.x0 >= p.w * 0.8 || b.y1 - b.y0 >= p.h * 0.8) continue;
      if (b.x0 < margin - 0.5 || b.x1 > p.w - margin + 0.5 ||
        b.y0 < margin / 2 || b.y1 > p.h - margin / 2) {
        bad.push(`page ${n + 1}: ink leaves the margin box`);
        break;
      }
    }
  });
  return done(name, bad, [`${pages.length} pages`]);
}

/** Addresses work: https web, mailto, international tel. */
export function linkCheck(v: View): Check {
  const bad: string[] = [];
  if (v.web && !/^https:\/\/[^\s/]+\.[^\s/]+/.test(v.web)) {
    bad.push(`web address "${v.web}" is not https`);
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)) bad.push("email is bad");
  const tels = [...v.phones, v.whatsapp, ...v.people.map((p) => p.phone)];
  for (const p of tels.filter((x): x is string => !!x)) {
    try { telUri(p); } catch (e) { bad.push((e as Error).message); }
  }
  return done("links", bad, ["web, email, phones"]);
}

/** Values the client has not confirmed, never in a file. */
export function heldValues(s: DataSheet): string[] {
  const out: string[] = [];
  const hold = (st: string, ...vals: (string | undefined)[]) => {
    if (st !== "confirmed") out.push(...vals.filter((x): x is string => !!x));
  };
  if (s.licence) {
    hold(s.licence.number.status, s.licence.number.value);
    if (s.licence.expiry) hold(s.licence.expiry.status,
      s.licence.expiry.value);
  }
  if (s.trn) hold(s.trn.status, s.trn.value);
  if (s.bank) hold(s.bank.iban.status, s.bank.iban.value);
  for (const c of s.credentials) hold(c.status, c.number, c.name.en,
    c.name.ar);
  for (const p of s.people) hold(p.status, p.name.en, p.name.ar,
    p.phone, p.email);
  return out;
}

export function secretCheck(file: string, text: string,
  held: string[]): Check {
  const read = plain(text);
  const bad = held.filter((h) => h && (text.includes(h) || read.includes(h)))
    .map((h) => `${file} carries "${h}", not confirmed by the client`);
  return done(`gate:${file}`, bad, ["no held value"]);
}

export const fontIsRegistered = (fontId: string): boolean =>
  loadRegistry().fonts.some((f) => f.id === fontId);
