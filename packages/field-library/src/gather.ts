import { readAgainBy } from "./dates";
import { fieldStudy } from "./field";
import { GRADES, readGrade } from "./grade";
import { leafById } from "./map";
import { gate, rank } from "./score";
import { mergeCandidates } from "./sources";
import type { City, Evidence, FieldRecord, Grade, GradeBlock, Leader,
  Leaf, Place, Scored, Source, Study, StudyReader, Widening }
  from "./types";

export const FIVE = 5;
const SAME = "same kind and grade";
const UNKNOWN = "same kind, grade not known";

export interface Method {
  sources: Source[];
  reader: StudyReader;
  today: string;
  /** Look up a kind by id (the map's by default). */
  kinds?: (id: string) => Leaf | undefined;
}

export function labelOf(readOn: string): string {
  return `leaders on these signals, as read on ${readOn}; to be read ` +
    `again by ${readAgainBy(readOn)}`;
}

const NOT_KEPT = "not kept: the maps source's terms let only its "
  + "identifier be kept; read again when it is shown";

/** What a record keeps of a place whose maps source keeps its
 * identifier alone: the day, the query asked, where it was seen, and
 * what its own pages and a register gave. No rating, no score. */
function evidenceIdOnly(p: Place, study: Study | null,
  today: string): Evidence[] {
  const e = (kind: string, value: string): Evidence =>
    ({ kind, value, readOn: p.readOn || today });
  const own = study?.address;
  return [
    e("rating", NOT_KEPT),
    e("query", p.query),
    e("seen-in", p.seenIn.join(", ")),
    e("place", own ? `${own.text} (from ${own.where})`
      : "address not kept: read it from the business's own pages"),
    e("licence", p.licenceChecked ? "checked in a register" :
      "not checked"),
    e("following", p.followers === null ? "no official way gave it" :
      String(p.followers)),
  ];
}

function evidence(s: Scored, today: string): Evidence[] {
  const p = s.place;
  const e = (kind: string, value: string): Evidence =>
    ({ kind, value, readOn: p.readOn || today });
  return [
    e("rating", p.reviews === null ?
      `${p.rating}, review count not shown` :
      `${p.rating} from ${p.reviews} reviews`),
    e("query", p.query),
    e("seen-in", p.seenIn.join(", ")),
    e("place", p.address ?? "address not shown"),
    e("licence", p.licenceChecked ? "checked in a register" :
      "not checked"),
    e("following", p.followers === null ? "no official way gave it" :
      String(p.followers)),
    e("signals", JSON.stringify(s.signals)),
  ];
}

interface Tagged {
  place: Place;
  leaf: Leaf;
  grade: ReturnType<typeof readGrade>;
}

async function pool(leaf: Leaf, city: City, m: Method):
  Promise<{ all: Tagged[]; notes: string[] }> {
  const look = m.kinds ?? leafById;
  const kinds = [leaf, ...leaf.siblings.map((id) => look(id))
    .filter((l): l is Leaf => !!l)];
  const notes: string[] = [];
  const all: Tagged[] = [];
  for (const k of kinds) {
    const found = await Promise.all(m.sources.map((s) =>
      s.gather(k, city, m.today)));
    notes.push(...found.map((f) => f.note));
    const g = gate(mergeCandidates(found));
    notes.push(...g.notes);
    for (const place of g.kept) {
      all.push({ place, leaf: k, grade: readGrade(place, k) });
    }
  }
  return { all, notes: [...new Set(notes)] };
}

/** Steps of the widening, nearest first. */
function steps(leaf: Leaf, grade: Grade | "not known", all: Tagged[]):
  { name: string; take: Tagged[] }[] {
  const own = all.filter((t) => t.leaf.id === leaf.id);
  const out: { name: string; take: Tagged[] }[] = [
    { name: SAME, take: own.filter((t) => t.grade.grade === grade) },
  ];
  if (grade !== "not known") {
    out.push({ name: UNKNOWN,
      take: own.filter((t) => t.grade.grade === "not known") });
  }
  for (const id of leaf.siblings) {
    out.push({ name: `nearest kind ${id}, same grade`, take: all.filter(
      (t) => t.leaf.id === id && t.grade.grade === grade) });
  }
  return out;
}

async function toLeader(
  t: Tagged, scored: Scored, rankNo: number, tier: string, leaf: Leaf,
  city: City, m: Method,
): Promise<Leader> {
  const study = await m.reader.read(t.place, leaf, city, m.today);
  const idOnly = t.place.keep === "id-only";
  return { rank: rankNo, placeId: t.place.id,
    name: idOnly ? study?.name?.text ?? null : t.place.name,
    chain: t.place.chain, score: idOnly ? null : scored.score,
    keptFrom: idOnly ? "id-only" : "all",
    evidence: idOnly ? evidenceIdOnly(t.place, study, m.today)
      : evidence(scored, m.today), tier,
    grade: t.grade.grade, gradeBasis: t.grade.basis, study };
}

async function block(
  leaf: Leaf, city: City, grade: Grade | "not known", all: Tagged[],
  m: Method,
): Promise<GradeBlock | null> {
  const chosen: { t: Tagged; s: Scored; tier: string }[] = [];
  const widened: Widening[] = [];
  for (const st of steps(leaf, grade, all)) {
    if (chosen.length >= FIVE || !st.take.length) continue;
    const ranked = rank(st.take.map((t) => t.place));
    const room = FIVE - chosen.length;
    const taken = ranked.slice(0, room).map((s) => ({ s, tier: st.name,
      t: st.take.find((t) => t.place.id === s.place.id)! }));
    chosen.push(...taken);
    if (st.name !== SAME) widened.push({ step: st.name, added: taken.length });
  }
  if (!chosen.length) return null;
  const leaders = await Promise.all(chosen.map((c, i) =>
    toLeader(c.t, c.s, i + 1, c.tier, leaf, city, m)));
  const chains = leaders.filter((l) => l.chain).length;
  const beside = await besides(leaf, city, grade, all, chosen, m);
  const short = leaders.length < FIVE;
  return { grade, leaders, independents: leaders.length - chains, chains,
    independentsBeside: beside, short,
    shortNote: short ? `only ${leaders.length} found, even widened; ` +
      "not padded" : "", widened, field: fieldStudy(leaders, city) };
}

async function besides(
  leaf: Leaf, city: City, grade: Grade | "not known", all: Tagged[],
  chosen: { t: Tagged }[], m: Method,
): Promise<Leader[]> {
  if (chosen.filter((c) => c.t.place.chain).length < 3) return [];
  const ids = new Set(chosen.map((c) => c.t.place.id));
  const rest = all.filter((t) => t.leaf.id === leaf.id &&
    t.grade.grade === grade && !t.place.chain && !ids.has(t.place.id));
  const ranked = rank(rest.map((t) => t.place)).slice(0, 3);
  return Promise.all(ranked.map((s, i) => toLeader(
    rest.find((t) => t.place.id === s.place.id)!, s, FIVE + i + 1,
    "single shop beside the five", leaf, city, m)));
}

function ties(blocks: GradeBlock[]): string[] {
  const tied = blocks.some((b) => {
    const s = b.leaders.flatMap((l) => l.score === null ? [] : [l.score]);
    return new Set(s).size < s.length;
  });
  return tied ? ["some of the five tie on score: their order is not " +
    "meaningful"] : [];
}

/** One kind in one city -> one record, with a block for each grade. */
export async function buildRecord(
  leaf: Leaf, city: City, m: Method,
): Promise<FieldRecord> {
  const { all, notes } = await pool(leaf, city, m);
  const blocks: GradeBlock[] = [];
  const known = new Set(all.map((t) => t.grade.grade));
  for (const g of [...GRADES, "not known" as const]) {
    if (!known.has(g)) continue;
    const b = await block(leaf, city, g, all, m);
    if (b) blocks.push(b);
  }
  return { leafId: leaf.id, cityId: city.id, label: labelOf(m.today),
    readOn: m.today, readAgainBy: readAgainBy(m.today), grades: blocks,
    sourceNotes: [...notes, ...ties(blocks)] };
}
