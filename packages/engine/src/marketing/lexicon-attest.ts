import type { LexiconCountry, LexiconEntry } from "./lexicon-data";

/** How well a word is attested for one country on one day. */
export type LexiconStatus =
  | "attested" // two use sources of different owners, dated, in range
  | "reference-only" // only pages about the word
  | "single-owner" // use sources, but fewer than two owners
  | "stale" // enough owners, but too old for this register
  | "wrong-country" // sources exist only for other countries
  | "not-attested"; // no source at all

export type LexiconVerdict = {
  entry: string;
  country: LexiconCountry;
  status: LexiconStatus;
  owners: string[]; // the owners that count
  reason: string;
};

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const valid = (d: unknown): d is string => typeof d === "string"
  && DAY.test(d) && !Number.isNaN(Date.parse(`${d}T00:00:00Z`));

/** Slang and slogans need a date in the current or previous calendar
 * year of `asOf`; formal words may be older. A source with no
 * published date is dated by the day it was read. */
function recent(date: string, register: LexiconEntry["register"],
  asOf: string): boolean {
  if (register === "formal") return true;
  return Number(date.slice(0, 4)) >= Number(asOf.slice(0, 4)) - 1;
}

/** Decides one entry for one country. The rule is the attested-usage
 * check's: use sources only, same country, two different owners,
 * dated, recent for slang and slogans. A bad date never counts. */
export function lexiconAttest(entry: LexiconEntry,
  country: LexiconCountry, asOf: string): LexiconVerdict {
  const make = (status: LexiconStatus, reason: string,
    owners: string[] = []): LexiconVerdict => ({ entry: entry.id,
    country, status, owners, reason });
  if (!valid(asOf)) return make("not-attested", "the date asked is not valid");
  const here = entry.sources.filter((s) => s.country === country);
  if (entry.sources.length === 0) return make("not-attested",
    "no source is filed for this word");
  if (here.length === 0) return make("wrong-country",
    "sources exist only for other countries; they attest nothing here");
  const use = here.filter((s) => s.kind === "use");
  if (use.length === 0) return make("reference-only",
    "only pages about the word are filed, not uses of it");
  const dated = use.filter((s) => valid(s.published ?? s.dateRead));
  const owners = [...new Set(dated.map((s) => s.owner.trim().toLowerCase())
    .filter(Boolean))];
  if (owners.length < 2) return make("single-owner",
    "fewer than two owners with a dated use source", owners);
  const fresh = new Set(dated.filter((s) => recent(s.published ?? s.dateRead,
    entry.register, asOf)).map((s) => s.owner.trim().toLowerCase()));
  if (fresh.size < 2) return make("stale", `${entry.register} sources are `
    + "too old: two owners need dates in the current or previous year",
    [...fresh]);
  return make("attested", "two owners show it in use in this country",
    [...fresh]);
}
