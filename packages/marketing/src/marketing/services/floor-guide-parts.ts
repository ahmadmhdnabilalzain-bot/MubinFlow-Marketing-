// A study too long for one answer (LEDGER 4mj): a relay gives up on a
// call that runs long, and one draft of every sector's guidelines is a
// long answer. So the first draft is written in parts: the general
// guidelines from the whole study, then the sectors' own in batches,
// each from the files of its sectors alone. Each part is one short
// answer; the parts are put together into one draft that goes through
// the same gates as any other.
import {
  existsSync, mkdirSync, readFileSync, renameSync, writeFileSync,
} from "node:fs";
import path from "node:path";
import {
  MARKETING_FLOOR_GENERAL_MAX, MARKETING_FLOOR_SECTOR_MAX,
} from "@payroll/contract";
import { floorAnswerLimit, floorExpectOut } from "./floor-guide-limits";
import { FloorSilent } from "./floor-guide-resume";
import {
  FLOOR_GENERAL_SHAPE, FLOOR_SECTORS_SHAPE, floorGeneralPrompt,
  floorPromptKey, floorRepairPrompt, floorSectorsPrompt,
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

export type Ask = (prompt: string, limit?: number) => Promise<string>;
/** Answered parts, kept by the hash of their question. */
export type PartStore = { get(key: string): string | undefined;
  put(key: string, text: string): void };
export type PartsOptions = { batchChars?: number; store?: PartStore;
  /** Told when a part slips and a repair turn is about to be asked:
   * the run's failure budget takes one (LEDGER 4mq). */
  slip?: (why: string) => void };

/** One answer (a part, a patch, a checker's verdicts): kept when
 * there is one; else asked, read, and when it slips in shape, asked
 * once more as a short repair turn. Only an answer that reads is kept,
 * the moment it arrives. The answer is limited to `limit`. */
export async function floorKeptPart<T>(ask: Ask, o: PartsOptions,
  prompt: string, limit: number | undefined, shape: string,
  read: (text: string) => T):
  Promise<T> {
  const key = floorPromptKey(prompt);
  const kept = o.store?.get(key);
  if (kept !== undefined) {
    try { return read(kept); } catch { /* asked again below */ }
  }
  const text = await ask(prompt, limit);
  // silence is nobody's bad shape: no second asking in this run
  if (text.trim() === "") throw new FloorSilent();
  try {
    const v = read(text);
    o.store?.put(key, text);
    return v;
  } catch (e) {
    const why = String((e as Error).message);
    o.slip?.(why);
    const fixed = await ask(floorRepairPrompt(text, why, shape), limit);
    const v = read(fixed);
    o.store?.put(key, fixed);
    return v;
  }
}

/** The first draft, in parts, as one JSON text. A part with no answer,
 * or still wrong after its repair turn, throws; the parts kept so far
 * stay kept. */
export async function floorDraftInParts(s: MarketingFloorStudy,
  ask: Ask, o: PartsOptions = {}): Promise<string> {
  const general = await floorKeptPart(ask, o, floorGeneralPrompt(s),
    floorAnswerLimit(floorExpectOut(MARKETING_FLOOR_GENERAL_MAX)),
    FLOOR_GENERAL_SHAPE, readFloorGeneralPart);
  const sectors: unknown[] = [];
  for (const b of floorBatches(s, o.batchChars)) {
    sectors.push(...await floorKeptPart(ask, o, floorSectorsPrompt(b, general),
      floorAnswerLimit(floorExpectOut(b.sectors.length
        * MARKETING_FLOOR_SECTOR_MAX)), FLOOR_SECTORS_SHAPE,
      (t) => readFloorSectorsPart(t, b.sectors)));
  }
  return JSON.stringify({ general, sectors });
}

/** A folder of kept parts, kept for one writer model. */
export const floorPartsDir = (dir: string, model: string): PartStore => {
  // the writer's model is in the name: parts another model wrote are
  // never reused (LEDGER 4mu)
  const file = (key: string) => path.join(dir,
    `${floorPromptKey(`${model}\n${key}`)}.txt`);
  return {
  get: (key) => {
    const f = file(key);
    return existsSync(f) ? readFileSync(f, "utf8") : undefined;
  },
  put: (key, text) => {
    mkdirSync(dir, { recursive: true });
    // written whole or not at all: a restart mid-write keeps no half
    const tmp = `${file(key)}.${process.pid}.tmp`;
    writeFileSync(tmp, text);
    renameSync(tmp, file(key));
  },
  };
};
