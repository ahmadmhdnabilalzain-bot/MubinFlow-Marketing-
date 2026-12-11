// The part every form shares: the lockup, the sender's lines from the
// gated data sheet, and a footer of licence and tax registration
// numbers under their field labels.
import { type Identity, lockupSvg } from "@payroll/marketing-brand-kit";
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
function block(d: Doc, v: View, x: number, w: number, end: boolean): void {
  [v.name, ...senderLines(v)].forEach((s, k) => d.text(s, x, M + k * 4.4,
    w, 4.4, { size: k === 0 ? 9 : 7.5, head: k === 0,
      align: end ? "end" : "start" }));
}

/** Lockup at the start edge, sender lines beside it. Returns the y
 *  where the body of the form begins. */
export function header(d: Doc, id: Identity, views: View[],
  lang: FormLang): number {
  const lk = lockupFor(id, lang === "ar" ? "ar" : "en");
  const w = 46, h = Math.min(18, (w * lk.height) / lk.width);
  d.logo(lockupSvg(id, lk, "colour"), M, M, w, h);
  if (views.length === 1) block(d, views[0]!, W - M - 70, 70, true);
  else {
    block(d, views[0]!, M + 56, 52, false);
    block(d, views[1]!, W - M - 52, 52, true);
  }
  d.rule(M, M + 26, COL, d.t.primary);
  return M + 32;
}

/** Licence and registration numbers, each under its field label. */
export function footer(d: Doc, views: View[]): void {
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
