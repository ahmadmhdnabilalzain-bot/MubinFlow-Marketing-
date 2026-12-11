import { normalise } from "./text";
import type { Finding, Lang } from "./schema";

/** Our own list of words a feed may not carry unless the facts prove it. */
export const BANNED: Record<Lang, string[]> = {
  en: [
    "best", "number one", "#1", "guaranteed", "guarantee", "cure",
    "miracle", "risk-free", "certified", "compliant", "approved",
    "clinically proven", "free shipping", "free delivery", "sale",
    "discount", "% off", "lowest price", "lose weight", "official",
  ],
  ar: [
    "الافضل", "رقم 1", "مضمون", "ضمان", "علاج", "معجزة", "معتمد",
    "مثبت سريريا", "شحن مجاني", "توصيل مجاني", "تخفيضات", "خصم",
    "اقل سعر", "انقاص الوزن", "رسمي",
  ],
};

export type LintFn = (text: string, lang: Lang) => Finding[];

function hasWord(text: string, term: string): boolean {
  const t = normalise(term);
  const n = normalise(text);
  if (/[^\p{L}\p{N} -]/u.test(t)) return n.includes(t);
  const re = new RegExp(`(^|[^\\p{L}\\p{N}])${t}`, "u");
  return re.test(n);
}

/**
 * Banned words in `text`. A word is let through only where the text
 * carries a whole claim from the facts that contains it.
 */
export function bannedIn(
  text: string,
  lang: Lang,
  claims: string[],
): Finding[] {
  const n = normalise(text);
  const proven = claims.map(normalise).filter((c) => n.includes(c));
  const out: Finding[] = [];
  for (const term of BANNED[lang]) {
    if (!hasWord(text, term)) continue;
    if (proven.some((c) => c.includes(normalise(term)))) continue;
    out.push({
      code: "banned_claim",
      lang,
      words: term,
      message: `"${term}" is a banned or unproven claim`,
    });
  }
  return out;
}

/**
 * LINT1's rules, when that package is on the branch. It is looked up at
 * run time so this package builds without it.
 */
export async function loadCopyLint(): Promise<LintFn | undefined> {
  const name = "@payroll/marketing-copy-lint";
  try {
    const mod = (await import(/* @vite-ignore */ name)) as {
      lintText?: LintFn;
    };
    return mod.lintText;
  } catch {
    return undefined;
  }
}
