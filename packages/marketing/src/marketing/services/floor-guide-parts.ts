// A study too long for one answer (LEDGER 4mj): a relay gives up on a
// call that runs long, and one draft of every sector's guidelines is a
// long answer. So the first draft is written in parts: the general
// guidelines from the whole study, then the sectors' own in batches,
// each from the files of its sectors alone. Each part is one short
// answer; the parts are put together into one draft that goes through
// the same gates as any other.
import { createHash } from "node:crypto";
import {
  existsSync, mkdirSync, readFileSync, writeFileSync,
} from "node:fs";
import path from "node:path";
import {
  floorGeneralPrompt, floorJson, floorSectorsPrompt,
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

type Ask = (prompt: string) => Promise<string>;

/** The first draft, in parts, as one JSON text. `ask` is one call with
 * its retry; a part with no answer throws. */
export async function floorDraftInParts(s: MarketingFloorStudy,
  ask: Ask, batchChars?: number): Promise<string> {
  const g = floorJson(await ask(floorGeneralPrompt(s))) as
    { general?: unknown };
  const general = Array.isArray(g.general) ? g.general : [];
  const sectors: unknown[] = [];
  for (const b of floorBatches(s, batchChars)) {
    const x = floorJson(await ask(floorSectorsPrompt(b, general))) as
      { sectors?: { sector?: string }[] };
    for (const one of x.sectors ?? []) {
      if (b.sectors.includes(one.sector ?? "")
        && !sectors.some((y) => (y as { sector: string }).sector
          === one.sector)) sectors.push(one);
    }
  }
  return JSON.stringify({ general, sectors });
}

/** Keeps each answered part of a draft under `dir`, by a hash of its
 * question, so a run held part-way is resumed without paying for the
 * parts it already has. */
export function floorPartsKept(dir: string, ask: Ask): Ask {
  return async (prompt) => {
    const file = path.join(dir, `${createHash("sha256").update(prompt)
      .digest("hex").slice(0, 24)}.txt`);
    if (existsSync(file)) return readFileSync(file, "utf8");
    const text = await ask(prompt);
    mkdirSync(dir, { recursive: true });
    writeFileSync(file, text);
    return text;
  };
}
