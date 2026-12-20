// A word as particles. The whole word is shaped as one run by the
// font's own rules (Arabic comes out in its joined forms, Latin with
// its kerning), outlined, and fitted by its outline, not by the font's
// line box, so a descender or a tail is never cut off.
import { outlineText } from "@payroll/marketing-vector-kit";
import { flattenPath } from "./path";
import { formFromContours, type FormOptions, type FormShape }
  from "./form";

export interface WordOptions extends FormOptions {
  fontId?: string;             // a vector-kit font; chosen by script
  size?: number;               // outline size in font units; default 200
}

const ARABIC = /[؀-ۿݐ-ݿ]/;
const LATIN = /[A-Za-z]/;

export async function formFromWord(word: string,
  o: WordOptions): Promise<FormShape> {
  const text = word.trim();
  if (!text) throw new Error("formFromWord needs a word");
  const arabic = ARABIC.test(text);
  if (arabic && LATIN.test(text)) {
    throw new Error("one script to a word: form each script on its own");
  }
  const fontId = o.fontId
    ?? (arabic ? "noto-kufi-arabic-bold" : "noto-sans-bold");
  const out = await outlineText(fontId, text, o.size ?? 200);
  const cs = flattenPath(out.d, o.tol ?? 0.1);
  const shape = formFromContours(cs, o);
  shape.shaped = { script: arabic ? "arabic" : "latin", glyphs: out.glyphs,
    contextual: out.contextual, fontId };
  return shape;
}
