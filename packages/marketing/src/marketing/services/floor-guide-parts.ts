// A study too long for one answer (LEDGER 4mj): a relay gives up on a
// call that runs long, and one draft of every sector's guidelines is a
// long answer. So the first draft is written in parts: the general
// guidelines from the whole study, then the sectors' own in batches,
// each from the files of its sectors alone. Each part is one short
// answer; the parts are put together into one draft that goes through
// the same gates as any other.
import {
  existsSync, mkdirSync, readFileSync, writeFileSync,
} from "node:fs";
import path from "node:path";
import {
  floorGeneralPrompt, floorPromptKey, floorRepairPrompt, floorSectorsPrompt,
  readFloorGeneralPart, readFloorSectorsPart,
} from "./floor-guide-prompts";
import type {
  MarketingFloorFile, MarketingFloorStudy,
} from "./floor-guide-study";

/** A study longer than this many characters is drafted in parts. */
export const MARKETING_FLOOR_ONE_CALL_CHARS = 120_000;
/** A batch of sectors holds about this many characters of files; a
 * call that thinks long on more is cut off by the relay (HTTP 524). */
export const MARKETING_FLOOR_BATCH_CHARS = 25_000;

export type FloorBatch = { sectors: string[];
  files: MarketingFloorFile[]; sites: MarketingFloorStudy["sites"] };

/** The sectors in order, grouped so each batch is about 25,000 characters. */
export function floorBatches(s: MarketingFloorStudy,
  max: number = MARKETING_FLOOR_BATCH_CHARS): FloorBatch[] {
  const sectors = [...new Set(s.sites.map((x) => x.sector))];
  const batches: FloorBatch[] = [];
  for (const sector of sectors) {
    const files = s.files.filter((f) => s.sites.some((x) =>
      x.file === f.path && x.sector === sector));
    const size = files.reduce((n, f) => n + f.text.length, 0);
    const last = batches.at(-1);
    const have = last?.files.reduce((n, f) => n + f.text.length, 0) ?? 0;
    if (last !== undefined && have + size <= max) {
      last.sectors.push(sector); last.files.push(...files);
      last.sites.push(...s.sites.filter((x) => x.sector === sector));
    } else {
      batches.push({ sectors: [sector], files,
        sites: s.sites.filter((x) => x.sector === sector) });
    }
  }
  return batches;
}

export type Ask = (prompt: string) => Promise<string>;
/** Answered parts, kept by the hash of their question. */
export type PartStore = { get(key: string): string | undefined;
  put(key: string, text: string): void };

/** One part: kept when there is one; else asked, read, and when it
 * slips in shape, asked once more as a short repair turn (LEDGER 4mq).
 * Only an answer that reads is kept. */
async function part<T>(ask: Ask, store: PartStore | undefined,
  prompt: string, read: (text: string) => T): Promise<T> {
  const key = floorPromptKey(prompt);
  const kept = store?.get(key);
  if (kept !== undefined) {
    try { return read(kept); } catch { /* asked again below */ }
  }
  const text = await ask(prompt);
  try {
    const v = read(text);
    store?.put(key, text);
    return v;
  } catch (e) {
    const fixed = await ask(floorRepairPrompt(text, String(
      (e as Error).message)));
    const v = read(fixed);
    store?.put(key, fixed);
    return v;
  }
}

/** The first draft, in parts, as one JSON text. A part with no answer,
 * or still wrong after its repair turn, throws; the parts kept so far
 * stay kept. */
export async function floorDraftInParts(s: MarketingFloorStudy,
  ask: Ask, batchChars?: number, store?: PartStore): Promise<string> {
  const general = await part(ask, store, floorGeneralPrompt(s),
    readFloorGeneralPart);
  const sectors: unknown[] = [];
  for (const b of floorBatches(s, batchChars)) {
    sectors.push(...await part(ask, store, floorSectorsPrompt(b, general),
      (t) => readFloorSectorsPart(t, b.sectors)));
  }
  return JSON.stringify({ general, sectors });
}

/** A folder of kept parts. */
export const floorPartsDir = (dir: string): PartStore => ({
  get: (key) => {
    const f = path.join(dir, `${key}.txt`);
    return existsSync(f) ? readFileSync(f, "utf8") : undefined;
  },
  put: (key, text) => {
    mkdirSync(dir, { recursive: true });
    writeFileSync(path.join(dir, `${key}.txt`), text);
  },
});
