import {
  MARKETING_ARABIC_LETTER, marketingCopyFault,
} from "./arabic-copy-fault";
import type { MarketingCopyFault } from "./arabic-copy-fault";

const RLM = "‏";
const ALM = "؜";
const LRM = "‎";
const EMBEDDING = /[‪-‮]/g;
const ISOLATE_OPEN = /[⁦-⁨]/g;
const ISOLATE_CLOSE = /⁩/g;
const FIRST_STRONG = /[A-Za-zÀ-ɏ]|[ء-يٮ-ۓݐ-ݿﭐ-﷿ﹰ-﻿]/u;
const MARKS = `${RLM}${ALM}${LRM}⁧⁦`;

const letters = (t: string, re: RegExp) =>
  [...t].filter((c) => re.test(c)).length;

/** Whether the text is mostly Arabic, as its letters count. */
export function marketingArabicDominant(text: string): boolean {
  const latin = letters(text, /[A-Za-z]/);
  return letters(text, MARKETING_ARABIC_LETTER) >= Math.max(latin, 1);
}

/** Faults of direction in Arabic-dominant copy: (1) a piece whose
 * first letter is Latin, so a viewer sets the whole paragraph left to
 * right and the Arabic sentence ends on the wrong side; fixed by a
 * right-to-left mark at the start. (2) Embedding controls (U+202A to
 * 202E), which the contract refuses in stored text. (3) An isolate
 * left open or closed twice. */
export function marketingArabicDirection(text: string):
MarketingCopyFault[] {
  const out: MarketingCopyFault[] = [];
  if (!marketingArabicDominant(text)) return out;
  const first = FIRST_STRONG.exec(text);
  const lead = text.slice(0, first?.index ?? 0);
  if (first && /[A-Za-zÀ-ɏ]/.test(first[0])
    && ![...lead].some((c) => MARKS.includes(c))) {
    const run = /^[^؀-ۿ]+/.exec(text.slice(first.index))?.[0] ?? "";
    out.push(marketingCopyFault(text, "direction-start", "fault", 0,
      first.index + run.trimEnd().length,
      "the piece starts with a Latin word, so it will be set left to "
      + "right and the Arabic sentence ends on the wrong side; put a "
      + "right-to-left mark first", RLM + text.slice(0,
        first.index + run.trimEnd().length)));
  }
  for (const m of text.matchAll(EMBEDDING)) {
    out.push(marketingCopyFault(text, "direction-control", "fault",
      m.index!, m.index! + 1, "an embedding control (U+202A to "
      + "U+202E) is not allowed; use a mark or an isolate", ""));
  }
  const opens = [...text.matchAll(ISOLATE_OPEN)];
  const closes = [...text.matchAll(ISOLATE_CLOSE)];
  if (opens.length !== closes.length) {
    const at = (opens.at(-1) ?? closes.at(-1))!.index!;
    out.push(marketingCopyFault(text, "direction-isolate", "fault", at,
      at + 1, "an isolate is opened or closed without its pair"));
  }
  return out;
}
