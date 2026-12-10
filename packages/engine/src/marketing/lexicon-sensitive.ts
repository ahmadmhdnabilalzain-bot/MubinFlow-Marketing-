import { lexiconFind } from "./lexicon-match";

/**
 * Religious and royal terms that route a line to a person. Source: the
 * pack's sensitivities page (`skills/gulf-reader/frameworks/
 * sensitivities.md`, verified 2026-12-10), which rests on the UAE media
 * standards (Federal Media Law 55 of 2023) and is otherwise judgement.
 * The list finds a term; it never supplies sacred or royal wording, and
 * a clean result is never a release. No rulers' names are held: they
 * change, so the client's protocol office supplies them.
 */
export type SensitiveTerm = {
  id: string;
  area: "religion" | "royal";
  term: string;
  level: 1; // the editor's scale: offence outranks style
};

const r = (id: string, term: string): SensitiveTerm =>
  ({ id, area: "religion", term, level: 1 });
const k = (id: string, term: string): SensitiveTerm =>
  ({ id, area: "royal", term, level: 1 });

export const LEXICON_SENSITIVE: readonly SensitiveTerm[] = [
  r("allah", "الله"), r("quran", "القرآن"), r("prophet", "النبي"),
  r("messenger", "رسول الله"), r("kaaba", "الكعبة"),
  r("two-mosques", "الحرمين الشريفين"), r("sheikh-cleric", "الشيخ"),
  r("subhan", "سبحان الله"), r("bismillah", "بسم الله"),
  r("mashaallah", "ما شاء الله"), r("inshaallah", "إن شاء الله"),
  r("alhamdulillah", "الحمد لله"), r("dua", "دعاء"), r("verse", "آية"),
  k("highness", "صاحب السمو"), k("majesty", "صاحب الجلالة"),
  k("crown-prince", "ولي العهد"), k("ruler", "الحاكم"),
  k("royal-court", "الديوان الملكي"), k("amiri-court", "الديوان الأميري"),
  k("ruling-family", "الأسرة الحاكمة"), k("royal-family", "العائلة المالكة"),
];

export type SensitiveHit = SensitiveTerm & {
  start: number;
  end: number;
  text: string;
  action: string;
};

/** Where the text uses a listed religious or royal term. Each hit goes
 * to the Creative Director the same day; a person releases the line. */
export function lexiconSensitiveScan(text: string,
  terms: readonly SensitiveTerm[] = LEXICON_SENSITIVE): SensitiveHit[] {
  const out: SensitiveHit[] = [];
  for (const t of terms) {
    for (const h of lexiconFind(text, t.term)) {
      out.push({ ...t, ...h, action: "level 1: route to a person; never "
        + "write the wording; passed on the text read, a person releases "
        + "this line" });
    }
  }
  return out.sort((a, b) => a.start - b.start);
}
