import { readFileSync } from "node:fs";
import type { Candidates, City, Leaf, Place, Source, Study,
  StudyReader } from "./types";

type Kind = Source["kind"];
const key = (leaf: string, city: string) => `${leaf}|${city}`;

/** The "off" form of any source: nothing gathered, and it says so. */
export function offSource(kind: Kind): Source {
  return { kind, gather: async () =>
    ({ places: [], note: `${kind} source is off` }) };
}

/** A scripted source for tests: a table of places by leaf and city. */
export function scriptedSource(
  kind: Kind, table: Record<string, Place[]>,
): Source {
  return { kind, gather: async (leaf: Leaf, city: City) =>
    ({ places: table[key(leaf.id, city.id)] ?? [],
       note: `${kind} source (scripted)` }) };
}

/**
 * Reads candidates a person gathered with the web tools into a file
 * outside the repository: { "<leaf>|<city>": Place[] }.
 */
export function fileSource(kind: Kind, path: string): Source {
  const table = JSON.parse(readFileSync(path, "utf8")) as
    Record<string, Place[]>;
  return { kind, gather: async (leaf: Leaf, city: City) =>
    ({ places: table[key(leaf.id, city.id)] ?? [],
       note: `${kind} source (file)` }) };
}

export const offReader: StudyReader = { read: async () => null };

export function scriptedReader(table: Record<string, Study>): StudyReader {
  return { read: async (place: Place) => table[place.id] ?? null };
}

export function fileReader(path: string): StudyReader {
  return scriptedReader(JSON.parse(readFileSync(path, "utf8")));
}

/** Merge what several sources found of the same place. */
export function mergeCandidates(all: Candidates[]): Place[] {
  const by = new Map<string, Place>();
  for (const c of all) {
    for (const p of c.places) {
      const old = by.get(p.id);
      by.set(p.id, old ? join(old, p) : { ...p });
    }
  }
  return [...by.values()];
}

function join(a: Place, b: Place): Place {
  return {
    ...a,
    seenIn: [...new Set([...a.seenIn, ...b.seenIn])],
    licenceChecked: a.licenceChecked || b.licenceChecked,
    operating: a.operating && b.operating,
    followers: a.followers ?? b.followers,
    ...(a.keep === "id-only" || b.keep === "id-only"
      ? { keep: "id-only" as const } : {}),
    reviews: most(a.reviews, b.reviews),
    rating: (a.reviews ?? -1) >= (b.reviews ?? -1) ? a.rating : b.rating,
  };
}

function most(a: number | null, b: number | null): number | null {
  if (a === null) return b;
  return b === null ? a : Math.max(a, b);
}
