// The part every form shares: the lockup, the sender's lines from the
// gated data sheet, and a footer of licence and tax registration
// numbers under their field labels.
import { type Identity, deviceSvg } from "@payroll/marketing-brand-kit";
import { lockupItems } from "./page";
import { svgOf } from "./takumi";
import { lockupFor } from "./design";
import { type Doc, H, M, W } from "./forms-doc";
import { FORM_LABELS } from "./forms-labels";
import type { FormLang } from "./forms-types";
import type { View } from "./gate";

export const COL = W - 2 * M;

/** The sender's contact lines, in the view's own language. */
export function senderLines(v: View): string[] {
  return [v.address, v.phones[0], v.email, v.web]
    .filter((s): s is string => !!s);
}

/** One sender block; `slot` is where it sits when there are two. */
function block(d: Doc, v: View, x: number, w: number, end: boolean,
  colour: string): void {
  [v.name, ...senderLines(v)].forEach((s, k) => d.text(s, x, 11 + k * 4.4,
    w, 4.4, { size: k === 0 ? 9 : 7.5, head: k === 0, colour,
      align: end ? "end" : "start" }));
}

const BAND = 38;

/** A full-width band of the main colour carrying the brand device,
 *  the reversed lockup and the sender's lines. Returns the y where the
 *  body of the form begins. */
export function header(d: Doc, id: Identity, views: View[],
  lang: FormLang): number {
  d.logo(deviceSvg(id, "orbit", W, BAND, d.t.primary, 0.2), 0, 0, W, BAND);
  const lk = lockupFor(id, lang === "ar" ? "ar" : "en");
  const w = 46, h = Math.min(18, (w * lk.height) / lk.width);
  const rev = lockupItems(id, lang === "ar" ? "ar" : "en", 0, 0, 100,
    d.onFill(d.t.primary));
  d.logo(svgOf(rev.items, rev.width, 100), M, (BAND - h) / 2, w, h);
  const ink = d.onFill(d.t.primary);
  if (views.length === 1) block(d, views[0]!, W - M - 70, 70, true, ink);
  else {
    block(d, views[0]!, M + 56, 52, false, ink);
    block(d, views[1]!, W - M - 52, 52, true, ink);
  }
  d.rect(0, BAND, W, 1.2, d.t.accent);
  return M + 32;
}

/** Licence and registration numbers, each under its field label. */
export function footer(d: Doc, views: View[]): void {
  d.rect(0, H - 4, W, 4, d.t.primary);
  d.rect(0, H - 5.2, W, 1.2, d.t.accent);
  d.rule(M, H - M - 6, COL, d.t.primary);
  views.forEach((v, i) => {
    const parts = [
      v.licence && `${FORM_LABELS.licence[v.lang]}: ${v.licence}`,
      v.trn && `${FORM_LABELS.trn[v.lang]}: ${v.trn}`].filter(Boolean);
    if (!parts.length) return;
    const both = views.length > 1, w = both ? COL / 2 - 2 : COL;
    d.text(parts.join("    "), both && i === 1 ? M + COL / 2 + 2 : M,
      H - M - 4, w, 4, { size: 7, align: both && i === 1 ? "end"
        : "start" });
  });
}
