// A label drawn in the form's language: one line in English or in
// Arabic, or both. "stack" puts them one above the other; "split"
// puts English at the start of the cell and Arabic at its end.
import type { Doc, TextOpt } from "./forms-doc";
import { FORM_LABELS, type FormLabel } from "./forms-labels";
import type { FormLang } from "./forms-types";

export const LINE = 4.2;

export function lab(d: Doc, lang: FormLang, id: FormLabel, x: number,
  y: number, w: number, o: TextOpt = {}, mode: "stack" | "split" = "stack",
): void {
  const L = FORM_LABELS[id], h = LINE;
  if (lang !== "both") {
    d.text(L[lang], x, y, w, h, o);
    return;
  }
  if (mode === "split") {
    d.text(L.en, x, y, w, h, { ...o, align: "start" });
    d.text(L.ar, x, y, w, h, { ...o, align: "end" });
    return;
  }
  d.text(L.en, x, y, w, h, o);
  d.text(L.ar, x, y + h, w, h, o);
}

/** Height a stacked label takes. */
export const labH = (lang: FormLang): number =>
  lang === "both" ? 2 * LINE : LINE;
