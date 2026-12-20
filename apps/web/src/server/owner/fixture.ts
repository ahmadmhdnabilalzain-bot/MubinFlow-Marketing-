// A fixture store for the owner's screens: records by client and
// kind in one JSON file, read through the same record readers as the
// live store. For tests and live runs only; production refuses it, and
// nothing under jobs/ is ever read or written here.
import { readFileSync } from "node:fs";
import type { HealthFact } from "../../owner/facts";
import type { ClientRow, ClientView } from "../data/types";
import type { FirstShotView } from "../data/first-shot";
import type { StandingRow } from "../data/standing";
import { KINDS, type Kind } from "../../owner/records";

export type FixtureStore = {
  /** What the fixture is, for a reader of the file. */
  note: string;
  clients: ClientRow[];
  views: Record<string, ClientView>;
  standing: StandingRow[];
  firstShot: FirstShotView | null;
  health: HealthFact | null;
  /** Records by client, then kind: the shapes of the product's own. */
  records: Record<string, Partial<Record<Kind, unknown[]>>>;
};

/** The fixture the environment names, or null. Refused in production
 * so that a live screen can never show made-up facts. */
export function fixtureStore(env = process.env): FixtureStore | null {
  const file = env.MARKETING_OWNER_FIXTURE;
  if (!file) return null;
  if (env.NODE_ENV === "production") {
    throw new Error("The owner fixture store is off in production.");
  }
  const j = JSON.parse(readFileSync(file, "utf8")) as FixtureStore;
  for (const per of Object.values(j.records)) {
    for (const k of Object.keys(per)) {
      if (!(KINDS as readonly string[]).includes(k)) {
        throw new Error(`The fixture holds an unknown record kind: ${k}`);
      }
    }
  }
  return j;
}

/** The records of a kind, as a reader gives them. */
export const fixtureRecords = (f: FixtureStore, client: string,
  kind: Kind): Record<string, unknown>[] =>
  (f.records[client]?.[kind] ?? []) as Record<string, unknown>[];
