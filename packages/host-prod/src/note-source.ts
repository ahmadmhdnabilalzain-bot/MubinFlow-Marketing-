// The notes a film or picture prompt is held against (LEDGER 4pk):
// the reference films' motion notes in org/motion-notes, read with the
// sections of org/motion-note-rules.json, as tools/walkthrough.mjs
// reads them. `own` gives the sha256 of the notes of the order's own
// films, which are exempt. A missing folder or rules file is not an
// empty list: the check answers undefined and every call is refused.
import fs from "node:fs";
import path from "node:path";
import type { MarketingMotionNote } from "@payroll/contract";
import type { NoteCheck } from "@payroll/marketing-media-gen";

const ROOT = path.resolve(import.meta.dirname, "../../..");

export type NoteSourceOptions = {
  /** The repository's org folder; the checked-in one if unset. */
  orgDir?: string;
  /** The sha256 of the notes of this order's own films. */
  own?: (client: string) => Promise<readonly string[]> | readonly string[];
};

/** The check of a client's call, read from the notes on disk. */
export function motionNoteCheck(o: NoteSourceOptions = {}):
(client: string) => Promise<NoteCheck | undefined> {
  const org = o.orgDir ?? path.join(ROOT, "org");
  return async (client) => {
    const dir = path.join(org, "motion-notes");
    const rules = path.join(org, "motion-note-rules.json");
    if (!fs.existsSync(dir) || !fs.existsSync(rules)) return undefined;
    const sections = (JSON.parse(fs.readFileSync(rules, "utf8")) as
      { sections?: string[] }).sections;
    if (!sections?.length) return undefined;
    const notes = fs.readdirSync(dir).filter((f) => f.endsWith(".json"))
      .map((f) => JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")) as
        MarketingMotionNote);
    return { notes, sections, own: await (o.own?.(client) ?? []) };
  };
}
