import {
  MARKETING_ARABIC_LETTER, marketingCopyFault,
} from "./arabic-copy-fault";
import type { MarketingCopyFault } from "./arabic-copy-fault";
import { marketingArabicDominant } from "./arabic-copy-direction";

const LRI = "⁦";
const PDI = "⁩";
const RLM = "‏";
const OVERRIDE = /[‭‮]/g;
const EMBED = /[‪‫‬]/g;
const ISOLATE = /[⁦-⁩]/g;
const HIDDEN = /[​⁠﻿]/g;
const JOINER = /[‌‍]/g;
const LATIN_RUN =
  /[A-Za-z][A-Za-z0-9'’&.-]*(?:[ ,]+[A-Za-z0-9][A-Za-z0-9'’&.-]*)+/g;
const SIGNED = /[-+−]\s?\d[\d.,٠-٩٫]*\s?(?:%|٪)?/g;

const arabicBefore = (t: string, at: number) =>
  MARKETING_ARABIC_LETTER.test(t.slice(Math.max(0, at - 4), at));
const arabicAfter = (t: string, at: number) =>
  MARKETING_ARABIC_LETTER.test(t.slice(at, at + 4));

function controls(text: string): MarketingCopyFault[] {
  const out: MarketingCopyFault[] = [];
  const one = (re: RegExp, rule: string, level: "fault" | "advice",
    msg: string) => {
    for (const m of text.matchAll(re)) {
      out.push(marketingCopyFault(text, rule, level, m.index!,
        m.index! + 1, msg, ""));
    }
  };
  one(OVERRIDE, "bidi-override", "fault", "a direction override "
    + "(U+202D or U+202E) can show the text in a different order than "
    + "it is stored; take it out");
  one(EMBED, "bidi-embedding", "fault", "an embedding control (U+202A "
    + "to U+202C) is not allowed; use an isolate or a mark");
  one(HIDDEN, "hidden-mark", "fault", "a hidden zero-width mark breaks "
    + "search, matching and copy; take it out");
  for (const m of text.matchAll(JOINER)) {
    const inside = arabicBefore(text, m.index!)
      && arabicAfter(text, m.index! + 1);
    if (inside) continue;
    out.push(marketingCopyFault(text, "hidden-joiner", "advice",
      m.index!, m.index! + 1, "a joiner or non-joiner with no Arabic "
      + "letter on both sides does nothing a reader sees", ""));
  }
  return out.concat(isolates(text));
}

function isolates(text: string): MarketingCopyFault[] {
  const out: MarketingCopyFault[] = [];
  const open: number[] = [];
  for (const m of text.matchAll(ISOLATE)) {
    if (m[0] !== PDI) { open.push(m.index!); continue; }
    if (open.pop() === undefined) {
      out.push(marketingCopyFault(text, "bidi-isolate", "fault",
        m.index!, m.index! + 1, "an isolate is closed that was never "
        + "opened", ""));
    }
  }
  for (const at of open) {
    out.push(marketingCopyFault(text, "bidi-isolate", "fault", at,
      at + 1, "an isolate is opened and never closed"));
  }
  return out;
}

/** A run of two or more Latin words inside Arabic text: where the
 * run's own punctuation meets Arabic, the order can flip. */
function latinRuns(text: string): MarketingCopyFault[] {
  const out: MarketingCopyFault[] = [];
  for (const m of text.matchAll(LATIN_RUN)) {
    const [a, b] = [m.index!, m.index! + m[0].length];
    if (!arabicBefore(text, a) && !arabicAfter(text, b)) continue;
    if (text.slice(a - 1, a) === LRI) continue;
    out.push(marketingCopyFault(text, "latin-run", "advice", a, b,
      `"${m[0]}" is Latin words inside Arabic text; wrap it in an `
      + "isolate so its words keep their order", LRI + m[0] + PDI));
  }
  return out;
}

/** A sign before a number after Arabic text: in a right-to-left line
 * the sign can be shown on the wrong side of the number. */
function signs(text: string): MarketingCopyFault[] {
  const out: MarketingCopyFault[] = [];
  for (const m of text.matchAll(SIGNED)) {
    const [a, b] = [m.index!, m.index! + m[0].length];
    if (!arabicBefore(text, a) || text.slice(a - 1, a) === LRI) continue;
    out.push(marketingCopyFault(text, "sign-number", "advice", a, b,
      `the sign in "${m[0]}" can be shown after the number in an `
      + "Arabic line; wrap it in an isolate", LRI + m[0] + PDI));
  }
  return out;
}

function start(text: string): MarketingCopyFault[] {
  const first = /[A-Za-z]|[؀-ۿ]/.exec(text);
  if (!first || !/[A-Za-z]/.test(first[0])) return [];
  if (text.slice(0, first.index).includes(RLM)) return [];
  const end = first.index + (/^[^؀-ۿ]*/.exec(
    text.slice(first.index))?.[0].trimEnd().length ?? 1);
  return [marketingCopyFault(text, "latin-start", "fault", 0, end,
    "the piece starts with a Latin word, so the line is set left to "
    + "right and the Arabic ends on the wrong side; put a right-to-left "
    + "mark first", RLM + text.slice(0, end))];
}

/** Mixed-direction hazards in Arabic-dominant copy, each with its
 * place: direction overrides and embeddings, hidden marks, isolates
 * left open, a Latin start, Latin runs inside Arabic and signs before
 * numbers. Text with no Arabic letter is returned with no fault; the
 * Latin-start rule applies to mostly Arabic text only. */
export function marketingTextBidiScan(text: string):
MarketingCopyFault[] {
  if (!MARKETING_ARABIC_LETTER.test(text)) return [];
  const lead = marketingArabicDominant(text) ? start(text) : [];
  return [...controls(text), ...lead, ...latinRuns(text),
    ...signs(text)].sort((a, b) => a.start - b.start || a.end - b.end);
}
