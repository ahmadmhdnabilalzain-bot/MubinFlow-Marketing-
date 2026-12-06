import { readAgainBy } from "./dates";
import { fieldStudy } from "./field";
import { gate, rank } from "./score";
import { mergeCandidates } from "./sources";
import type { City, Evidence, FieldRecord, Leader, Leaf, Place, Scored,
  Source, StudyReader } from "./types";

export const FIVE = 5;
export const LABEL = "leaders on these signals" as const;

export interface Method {
  sources: Source[];
  reader: StudyReader;
  today: string;
}

function evidence(s: Scored, today: string): Evidence[] {
  const p = s.place;
  const e = (kind: string, value: string): Evidence =>
    ({ kind, value, readOn: p.readOn || today });
  return [
    e("rating", p.reviews === null ? `${p.rating}, review count not shown` :
      `${p.rating} from ${p.reviews} reviews`),
    e("query", p.query),
    e("seen-in", p.seenIn.join(", ")),
    e("licence", p.licenceChecked ? "checked in a register" :
      "not checked"),
    e("following", p.followers === null ? "no official way gave it" :
      String(p.followers)),
    e("signals", JSON.stringify(s.signals)),
  ];
}

async function toLeader(
  s: Scored, i: number, leaf: Leaf, city: City, m: Method,
): Promise<Leader> {
  const study = await m.reader.read(s.place, leaf, city, m.today);
  return { rank: i + 1, placeId: s.place.id, name: s.place.name,
    chain: s.place.chain, score: s.score, evidence: evidence(s, m.today),
    study };
}

/** One field in one city -> one record. */
export async function buildRecord(
  leaf: Leaf, city: City, m: Method,
): Promise<FieldRecord> {
  const found = await Promise.all(m.sources.map((s) =>
    s.gather(leaf, city, m.today)));
  const { kept, notes } = gate(mergeCandidates(found));
  const ranked = rank(kept);
  const five = ranked.slice(0, FIVE);
  const leaders = await Promise.all(five.map((s, i) =>
    toLeader(s, i, leaf, city, m)));
  const mixed = pick(five, kept);
  const beside = await Promise.all(
    mixed.map((s, i) => toLeader(s, FIVE + i, leaf, city, m)));
  const chains = five.filter((s) => s.place.chain).length;
  const short = leaders.length < FIVE;
  return {
    leafId: leaf.id, cityId: city.id, label: LABEL, readOn: m.today,
    readAgainBy: readAgainBy(m.today), leaders,
    independents: leaders.length - chains, chains,
    independentsBeside: beside, short,
    shortNote: short ? `only ${leaders.length} qualified; not padded` : "",
    field: fieldStudy(leaders, city),
    sourceNotes: [...found.map((f) => f.note), ...notes, ...ties(five)],
  };
}

/** Best single shops outside the five, when the five are mostly chains. */
function pick(five: Scored[], kept: Place[]): Scored[] {
  const chains = five.filter((s) => s.place.chain).length;
  if (chains < 3) return [];
  const ids = new Set(five.map((s) => s.place.id));
  return rank(kept).filter((s) => !s.place.chain &&
    !ids.has(s.place.id)).slice(0, 3);
}

function ties(five: Scored[]): string[] {
  const scores = five.map((s) => s.score);
  return new Set(scores).size < scores.length ?
    ["some of the five tie on score: their order is not meaningful"] : [];
}
