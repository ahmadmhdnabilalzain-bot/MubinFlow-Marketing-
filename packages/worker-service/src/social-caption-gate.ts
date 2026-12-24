// The gates a social caption passes before the senior seat or the
// client sees it. Exact facts refuse: length and hashtags, Arabic form,
// the phrases the client said never to say, the languages they chose
// (5bf) and no price the brief does not hold. A claim, promise or
// dialect word is only a note to the reader, which judges by meaning.
import { marketingLanguageFault, type MarketingLang }
  from "@payroll/contract";
import { MARKETING_WORD_CHECKS, marketingRunPackGates }
  from "@payroll/marketing/marketing";
import { wordsWhy } from "./ads-words-gate";
import type { SocialPiece } from "./social-order-types";

export type CaptionRules = {
  languages: MarketingLang[];
  /** Phrases the client said never to say. */
  never: string[];
  /** The brief's own words: a caption's price has to stand in them. */
  said: string };

const CUR = "(?:AED|Dhs?\\b|dirhams?|درهم|د\\.إ)";
const NUM = "(\\d[\\d,]*(?:\\.\\d+)?)";
const AMOUNT = new RegExp(`${CUR}\\s?${NUM}|${NUM}\\s?${CUR}`, "gi");

/** The amounts of money a text names, in Western digits. */
function amounts(text: string): string[] {
  const t = text.replace(/[٠-٩]/g,
    (d) => String(d.charCodeAt(0) - 0x660)).replace(/٬/g, ",");
  return [...t.matchAll(AMOUNT)]
    .map((m) => String(Number((m[1] ?? m[2]!).replace(/,/g, ""))));
}

/** The caption as it is posted: the words, then the tags. */
function posted(p: SocialPiece): string[] {
  const tags = p.hashtags?.join(" ");
  return [p.caption.en, p.caption.ar].filter((w): w is string => !!w)
    .map((w) => tags ? `${w}\n\n${tags}` : w);
}

async function packFaults(p: SocialPiece, words: boolean):
  Promise<string[]> {
  const assets = posted(p).map((body) => ({
    heading: `${p.platform} caption`, placement: p.platform,
    body: [{ words: body }] }));
  return (await marketingRunPackGates("copy-deliverable", { assets },
    (g) => MARKETING_WORD_CHECKS.includes(g) === words)).faults;
}

function briefFaults(p: SocialPiece, r: CaptionRules): string[] {
  const out: string[] = [];
  const wrong = marketingLanguageFault(
    { en: p.caption.en ?? "", ar: p.caption.ar ?? "" }, r.languages);
  if (wrong) out.push(wrong);
  const known = new Set(amounts(r.said));
  for (const a of new Set(posted(p).flatMap(amounts))) {
    if (!known.has(a)) {
      out.push(`a price the brief does not hold: AED ${a}`);
    }
  }
  return out;
}

/** Every exact reason this caption may not go on; none is a pass. With
 * no brief to read, the checks that need none still run. */
export async function captionFaults(p: SocialPiece,
  rules?: CaptionRules): Promise<string[]> {
  const said = rules?.never.find((n) => n.trim() && posted(p).some((x) =>
    x.toLowerCase().includes(n.trim().toLowerCase())));
  return [...await packFaults(p, false),
    ...(said ? [`you asked us never to say "${said}"`] : []),
    ...(rules ? briefFaults(p, rules) : [])];
}

/** What code noticed in the words, for the reader to judge. */
export async function captionNotes(p: SocialPiece): Promise<string[]> {
  const claim = wordsWhy([...posted(p), ...p.onPicture ?? []], []);
  return [...await packFaults(p, true), ...(claim ? [claim] : [])];
}
