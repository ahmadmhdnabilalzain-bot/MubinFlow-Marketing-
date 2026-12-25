// What ends a floor study that keeps failing its gates. After the writer's
// fixes the managing director writes, gets the gate's exact finding and
// writes once more; still failing, the run is held as technical with
// both drafts kept. The writer confirms a draft it did not write.
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import type { MarketingFloorDraft } from "@payroll/contract";

export const FLOOR_DIRECTOR_WRITES = 2;

export const floorAlarmWords = (round: number): string =>
  `ALARM: round ${round} is written by the managing director after the `
  + "writer's fixes";

/** Keeps a director's draft as a file and names it; the text itself
 * where the run has no folder. */
export function floorKeepDraft(dir: string | undefined, n: number,
  draft: string): string {
  if (dir === undefined) return draft;
  mkdirSync(dir, { recursive: true });
  const file = path.join(dir, `director-draft-${n}.json`);
  writeFileSync(file, draft);
  return file;
}

export const floorStillFails = (gate: string, finding: string[],
  drafts: string[]): string => `the managing director wrote twice and `
  + `${gate} still fail the draft: ${finding.join("; ")}. Drafts: `
  + drafts.join(" and ");

const CONFIRM = "Confirm the draft the managing director wrote. Answer "
  + '{"confirm": true or false, "words": what you take from it, or what '
  + "is wrong}.\nDRAFT:\n";

export type FloorConfirm = <T>(prompt: string, shape: string,
  read: (t: string) => T) => Promise<T>;

/** The writer's confirmation of a draft it did not write, asked twice at
 * most; the reason the order waits, or null. */
export async function floorWriterConfirms(ask: FloorConfirm,
  draft: MarketingFloorDraft): Promise<string | null> {
  let no = "";
  for (let n = 0; n < 2; n += 1) {
    const got = await ask(`${CONFIRM}${JSON.stringify(draft)}${no}`,
      "confirm", (t) => {
        const o = JSON.parse(t) as { confirm?: unknown; words?: unknown };
        if (typeof o.confirm !== "boolean") {
          throw new Error("no confirm true or false");
        }
        return { ok: o.confirm, words: String(o.words ?? "") };
      });
    if (got.ok) return null;
    no = `\nAsked again. You said: ${got.words}`;
  }
  return "the draft is not confirmed by the writer, asked twice";
}
