import { normalise } from "./text";

/** A concept that must be in the facts before the copy may use it. */
export type Concept = { id: string; en: string[]; ar: string[] };

export const CONCEPTS: Concept[] = [
  { id: "black", en: ["black"], ar: ["اسود"] },
  { id: "white", en: ["white"], ar: ["ابيض"] },
  { id: "red", en: ["red"], ar: ["احمر"] },
  { id: "blue", en: ["blue", "navy"], ar: ["ازرق", "كحلي"] },
  { id: "green", en: ["green"], ar: ["اخضر"] },
  { id: "yellow", en: ["yellow"], ar: ["اصفر"] },
  { id: "pink", en: ["pink"], ar: ["وردي"] },
  { id: "grey", en: ["grey", "gray"], ar: ["رمادي"] },
  { id: "brown", en: ["brown"], ar: ["بني"] },
  { id: "gold", en: ["gold", "golden"], ar: ["ذهبي"] },
  { id: "silver", en: ["silver"], ar: ["فضي"] },
  { id: "cotton", en: ["cotton"], ar: ["قطن"] },
  { id: "leather", en: ["leather"], ar: ["جلد"] },
  { id: "silk", en: ["silk"], ar: ["حرير"] },
  { id: "wool", en: ["wool"], ar: ["صوف"] },
  { id: "linen", en: ["linen"], ar: ["كتان"] },
  { id: "steel", en: ["steel", "stainless"], ar: ["ستانلس"] },
  { id: "wood", en: ["wood", "wooden"], ar: ["خشب"] },
  { id: "glass", en: ["glass"], ar: ["زجاج"] },
  { id: "plastic", en: ["plastic"], ar: ["بلاستيك"] },
  { id: "men", en: ["men", "mens", "male"], ar: ["رجالي", "للرجال"] },
  { id: "women", en: ["women", "womens", "female"], ar: ["نسائي", "للنساء"] },
  { id: "kids", en: ["kids", "children"], ar: ["اطفال", "للاطفال"] },
  { id: "organic", en: ["organic"], ar: ["عضوي"] },
  { id: "waterproof", en: ["waterproof"], ar: ["مقاوم للماء"] },
  { id: "wireless", en: ["wireless"], ar: ["لاسلكي"] },
];

const words = (text: string): string[] =>
  normalise(text).split(/[^\p{L}\p{N}]+/u).filter(Boolean);

function hasTerm(text: string, term: string): boolean {
  const t = normalise(term);
  if (t.includes(" ")) return normalise(text).includes(t);
  const ws = words(text);
  return ws.some((w) => w === t || stripAr(w) === t);
}

/** Drop the Arabic definite article and a leading prefix letter. */
function stripAr(w: string): string {
  if (w.startsWith("ال")) return w.slice(2);
  return w;
}

/** Which concepts a text uses, in either language. */
export function conceptsIn(text: string): Set<string> {
  const found = new Set<string>();
  for (const c of CONCEPTS) {
    const terms = [...c.en, ...c.ar];
    if (terms.some((t) => hasTerm(text, t))) found.add(c.id);
  }
  return found;
}
