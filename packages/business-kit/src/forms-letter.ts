// Letterhead with a text block, and the certificate. Both use the
// shared header and footer or the same lockup, never a second mark.
import { type Identity, deviceSvg, lockupSvg }
  from "@payroll/marketing-brand-kit";
import { lockupFor } from "./design";
import { type Doc, H, M, W } from "./forms-doc";
import { COL, footer, header } from "./forms-head";
import { lab, labH } from "./forms-lab";
import type { FormData, FormLang } from "./forms-types";
import type { View } from "./gate";
import { marketingArabicIn } from "@payroll/contract/arabic-in";
import arGroup from
  "../../../org/client-arabic/groups/business-kit-forms-letter.json";
const arIn = marketingArabicIn("business-kit-forms-letter", arGroup);

type Letter = Extract<FormData, { kind: "letterhead" }>;
type Cert = Extract<FormData, { kind: "certificate" }>;
type Signer = NonNullable<Letter["signatory"]>;

function signer(d: Doc, s: Signer, lang: FormLang, x: number, y: number,
  w: number): void {
  d.rule(x, y, w, d.t.ink);
  lab(d, lang, "signed", x, y + 1, w, { size: 7, colour: d.t.primary });
  const y1 = y + 2 + labH(lang);
  d.text(s.name, x, y1, w, 5, { head: true, size: 9.5 });
  if (s.title) d.text(s.title, x, y1 + 5, w, 4.5, { size: 8.5 });
}

export function letterPage(d: Doc, id: Identity, f: Letter, views: View[],
  lang: FormLang): void {
  let y = header(d, id, views, lang) + 4;
  if (f.date) d.text(f.date, W - M - 50, y, 50, 5, { align: "end" });
  if (f.to) {
    d.text(f.to.name, M, y, 90, 5, { head: true, size: 10 });
    f.to.lines.forEach((s, i) => d.text(s, M, y + 5.5 + i * 4.4, 90, 4.4,
      { size: 8.5 }));
    y += 6 + f.to.lines.length * 4.4;
  }
  y += 8;
  if (f.subject) {
    d.text(f.subject, M, y, COL, 6, { head: true, size: 11,
      colour: d.t.primary });
    y += 10;
  }
  d.text(f.paragraphs.join("\n\n"), M, y, COL, H - y - 62,
    { size: 10, lh: 1.5 });
  if (f.signatory) signer(d, f.signatory, lang, M, H - 54, 60);
  footer(d, views);
}

function frame(d: Doc, id: Identity): void {
  d.logo(deviceSvg(id, "crop", W, H, d.t.paper, 0.07), 0, 0, W, H);
  const line = (a: number, t: number, c: string) => {
    d.rect(a, a, W - 2 * a, t, c); d.rect(a, H - a - t, W - 2 * a, t, c);
    d.rect(a, a, t, H - 2 * a, c); d.rect(W - a - t, a, t, H - 2 * a, c);
  };
  line(7, 1.6, d.t.primary);
  line(10.5, 0.5, d.t.accent);
}


export function certificatePage(d: Doc, id: Identity, f: Cert,
  views: View[], lang: FormLang): void {
  frame(d, id);
  const lk = lockupFor(id, lang === "ar" ? "ar" : "en");
  const w = 56, h = Math.min(22, (w * lk.height) / lk.width);
  d.logo(lockupSvg(id, lk, "colour"), (W - w) / 2, 30, w, h);
  const c = { align: "centre" as const };
  const mid = (s: string, y: number, hh: number, o: object = {}) =>
    d.text(s, M, y, COL, hh, { ...c, ...o });
  if (lang === "both") {
    mid("Certificate", 78, 12, { head: true, size: 30,
      colour: d.t.primary });
    mid(arIn("k001", "Certificate"), 92, 10, { head: true, size: 24,
      colour: d.t.primary });
  } else {
    lab(d, lang, "certificate", M, 82, COL,
      { ...c, head: true, size: 30, colour: d.t.primary });
  }
  lab(d, lang, "presentedTo", M, 116, COL, { ...c, size: 9 });
  mid(f.recipient, 132, 14, { head: true, size: 24 });
  d.rule(W / 2 - 40, 150, 80, d.t.primary);
  lab(d, lang, "reason", M, 158, COL, { ...c, size: 8,
    colour: d.t.primary });
  mid(f.reason, 168 + labH(lang) - 4, 18, { size: 12, lh: 1.4 });
  if (f.detail) mid(f.detail, 196, 16, { size: 9.5, lh: 1.4 });
  mid(f.date, 226, 5, { size: 9 });
  if (f.number) mid(f.number, 232, 5, { size: 8 });
  if (f.signatory) signer(d, f.signatory, lang, (W - 60) / 2, 252, 60);
  footer(d, views);
}
