/**
 * Gulf and Saudi usage list: the shapes, and a small seed.
 *
 * Why it exists: there is no native reader (`LEDGER.md` 4cx), so the
 * attested-usage check stands in (`skills/gulf-reader/frameworks/
 * attested-usage.md`, read 2026-12-10): a dialect word is kept for a
 * market only when two sources of different owners, dated, from that
 * country, show it used in the same sense.
 *
 * Sources read 2026-12-10 (the pack's own list, `skills/gulf-reader/
 * sources.md`): Emirati Arabic, Najdi Arabic and Hejazi Arabic pages
 * of Wikipedia, and Gulf News on Emirati dialect. They are REFERENCE
 * sources (a page about the language), not USE sources (a post or page
 * that uses the word), so the seed entries below stay "reference only"
 * and no seed entry passes the check by itself. Adding use sources,
 * with the link and the date read, is what promotes an entry.
 */

export const LEXICON_COUNTRIES = ["ae", "sa", "kw", "qa", "bh", "om"] as const;
export type LexiconCountry = (typeof LEXICON_COUNTRIES)[number];

export type LexiconSource = {
  owner: string; // the publisher; two posts of one brand are one owner
  url: string;
  country: LexiconCountry; // where the speaker or publisher sits
  dateRead: string; // YYYY-MM-DD, the day the page was read
  published?: string; // YYYY-MM-DD, the date on the page, when it has one
  /** `use`: the source uses the word in the entry's sense. `reference`:
   * a dictionary, an encyclopaedia or a list about the word. */
  kind: "use" | "reference";
};

export type LexiconEntry = {
  id: string;
  word: string;
  gloss: string; // plain English meaning
  /** `slang` and `slogan` sources must be recent; `formal` may be older. */
  register: "slang" | "slogan" | "formal";
  claimed: LexiconCountry[]; // the markets the entry is claimed for
  sources: LexiconSource[];
};

const WIKI = "Wikipedia";
const ref = (owner: string, url: string, country: LexiconCountry):
  LexiconSource => ({ owner, url, country, dateRead: "2026-12-10",
  kind: "reference" });

/** The seed: claims taken from the pack, none yet attested by use. */
export const LEXICON_SEED: readonly LexiconEntry[] = [
  { id: "mb-negator", word: "مب", gloss: "not (Emirati negator)",
    register: "slang", claimed: ["ae"], sources: [
      ref(WIKI, "https://en.wikipedia.org/wiki/Emirati_Arabic", "ae")] },
  { id: "wsh-what", word: "وش", gloss: "what (Najdi)", register: "slang",
    claimed: ["sa"], sources: [
      ref(WIKI, "https://en.wikipedia.org/wiki/Najdi_Arabic", "sa")] },
  { id: "eish-what", word: "إيش", gloss: "what (Hejazi)",
    register: "slang", claimed: ["sa"], sources: [
      ref(WIKI, "https://en.wikipedia.org/wiki/Hejazi_Arabic", "sa")] },
  { id: "shu-what", word: "شو", gloss: "what (Emirati)", register: "slang",
    claimed: ["ae"], sources: [
      ref("Gulf News", "https://gulfnews.com/amp/story/uae%2Funique-dialect"
        + "-can-tell-ones-nationality-1.643032", "ae")] },
];
