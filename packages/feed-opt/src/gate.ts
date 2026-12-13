import { bannedIn, type LintFn } from "./banned";
import { copyLint } from "./copylint";
import { conceptsIn } from "./lexicon";
import { LIMITS } from "./limits";
import type {
  Answer, CategoryRule, Channel, Copy, Finding, Lang, ProductFacts,
} from "./schema";
import { arabicShare, latinTokens, normalise, numbersIn } from "./text";

const factText = (p: ProductFacts): string =>
  [
    p.brand, p.name, p.nameAr ?? "", p.description,
    ...p.attributes.flatMap((a) => [a.value, a.valueAr ?? ""]),
  ].join(" ");

const find = (
  code: string, lang: Lang | "both", words: string, message: string,
): Finding => ({ code, lang, words, message });

function lengths(c: Copy, ch: Channel, lang: Lang): Finding[] {
  const lim = LIMITS[ch];
  const out: Finding[] = [];
  if (c.title.length > lim.titleMax) {
    out.push(find("title_too_long", lang, String(c.title.length),
      `title is over ${lim.titleMax} characters`));
  }
  if (c.description.length > lim.descriptionMax) {
    out.push(find("description_too_long", lang, String(c.description.length),
      `description is over ${lim.descriptionMax} characters`));
  }
  if (c.description.length < lim.descriptionMin) {
    out.push(find("description_too_short", lang, c.description,
      `description is under ${lim.descriptionMin} characters`));
  }
  return out;
}

function shape(c: Copy, lang: Lang): Finding[] {
  const out: Finding[] = [];
  const letters = c.title.replace(/[^A-Za-z]/g, "");
  if (letters.length > 6 && letters === letters.toUpperCase()) {
    out.push(find("all_caps", lang, c.title, "title is all capitals"));
  }
  if (/\p{Extended_Pictographic}|[!]{2,}|[★☆✔✓]/u.test(c.title)) {
    out.push(find("decoration", lang, c.title, "no emoji or symbols"));
  }
  for (const field of [c.title, c.description]) {
    const share = arabicShare(field);
    if (lang === "ar" && share < 0.5) {
      out.push(find("wrong_language", lang, field, "copy is not Arabic"));
    }
    if (lang === "en" && share > 0.05) {
      out.push(find("wrong_language", lang, field, "copy is not English"));
    }
  }
  return out;
}

/** Numbers, colours, materials and Latin names must come from the facts. */
function invented(c: Copy, p: ProductFacts, lang: Lang): Finding[] {
  const facts = factText(p);
  const text = `${c.title} ${c.description}`;
  const out: Finding[] = [];
  const knownNums = new Set(numbersIn(facts));
  for (const n of numbersIn(text)) {
    if (!knownNums.has(n)) {
      out.push(find("invented_number", lang, n, `${n} is not in the facts`));
    }
  }
  const known = conceptsIn(facts);
  for (const id of conceptsIn(text)) {
    if (!known.has(id)) {
      out.push(find("invented_attribute", lang, id, `${id} is not a fact`));
    }
  }
  if (lang === "ar") {
    const knownLatin = new Set(latinTokens(facts));
    for (const t of latinTokens(text)) {
      if (!knownLatin.has(t)) {
        out.push(find("invented_name", lang, t, `${t} is not in the facts`));
      }
    }
  }
  return out;
}

function ruleChecks(c: Copy, rule: CategoryRule | undefined, lang: Lang) {
  const out: Finding[] = [];
  const title = normalise(c.title);
  for (const w of rule?.bannedInTitle ?? []) {
    if (title.includes(normalise(w))) {
      out.push(find("category_ban", lang, w, `"${w}" not in this title`));
    }
  }
  return out;
}

export type GateInput = {
  answer: Answer;
  product: ProductFacts;
  channel: Channel;
  rule?: CategoryRule | undefined;
  lint?: LintFn | undefined;
};

/** Every reason this answer may not be written. Empty means it passes. */
export async function gate(input: GateInput): Promise<Finding[]> {
  const { answer, product, channel, rule } = input;
  const lint = input.lint ?? copyLint;
  const out: Finding[] = [];
  for (const lang of ["en", "ar"] as const) {
    const c = answer[lang];
    const text = `${c.title}\n${c.description}`;
    out.push(...lengths(c, channel, lang), ...shape(c, lang));
    out.push(...invented(c, product, lang), ...ruleChecks(c, rule, lang));
    out.push(...bannedIn(text, lang, product.claims));
    out.push(...(await lint(text, lang, product.claims)));
  }
  return out;
}
