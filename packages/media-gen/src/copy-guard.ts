// LEDGER 4pk: reference notes teach, they are never templates. Every
// prompt a film or picture call carries goes through the contract's
// marketingRefuseCopiedNote before anything is priced or sent: a text
// that holds more than 10% of one reference note is refused, unless
// the note is of the same client's own film (`own`). The check is not
// optional: a call with no check supplied is refused as well.
import {
  marketingRefuseCopiedNote, type MarketingMotionNote,
} from "@payroll/contract";
import { refuse } from "./answer";
import type { Failure } from "./types";

/** The notes a prompt is held against. An empty list is a statement
 * that none is held; it is never a default. */
export type NoteCheck = { notes: readonly MarketingMotionNote[];
  sections: readonly string[]; own?: readonly string[] };

/** Fields of a fal input that carry words a model may copy. */
export const PROMPT_FIELDS = ["prompt", "system_prompt"] as const;

/** Null when every text is clear of the notes, else the refusal. */
export function refuseCopied(texts: readonly string[],
  check: NoteCheck | undefined): Failure | null {
  if (!check) return refuse("no reference-note check was supplied for "
    + "this prompt: every prompt is held against the notes (LEDGER 4pk)");
  for (const t of texts) {
    try { marketingRefuseCopiedNote(t, check.notes, check.sections,
      check.own ?? []); } catch (e) {
      return refuse(e instanceof Error ? e.message : String(e));
    }
  }
  return null;
}

/** The prompt texts of an input. */
export const promptsOf = (input: Record<string, unknown>): string[] =>
  PROMPT_FIELDS.flatMap((k) => typeof input[k] === "string"
    ? [input[k] as string] : []);
