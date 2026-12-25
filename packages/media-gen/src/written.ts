// The words a paid maker receives are written by an agent from the maker's
// guide pages and read a second time before the call (LEDGER 5bq, 4tz):
// the plan's words are the brief, never the prompt. The reviewed record is
// filed for the usage gateway. A voice sheet's words are the client's
// script and are not rewritten: their record is its filed approval.
import { writeForMaker } from "../../../tools/lib/prompt-write.mjs";
import type { Sheet } from "./sheet";

/** One agent call: the answer and the id of its usage line. */
export type PromptAsk = (q: { system: string; task: string;
  review?: boolean }) => Promise<{ text: string; callId: string;
  costUsd: number | null }>;

const WRITTEN = new Set(["image", "video", "music", "sound"]);

/** The sheet with the reviewed words, or why nothing may be paid. */
export async function written(ask: PromptAsk | undefined, maker: string,
  kind: string, sheet: Sheet) {
  if (!ask || !WRITTEN.has(kind)) return { ok: true as const, sheet };
  const refs = (sheet.references ?? []).map((r, i) =>
    `Reference ${i + 1}: ${r.role ?? "reference"}`);
  const brief = [`Make: ${sheet.prompt}`, ...refs].join("\n");
  let got;
  try {
    got = await writeForMaker({ ask, maker, brief });
  } catch (e) {
    // nothing was sent to the maker: this is no charged attempt
    return { ok: false as const, message: "the prompt was not written: "
      + `${e instanceof Error ? e.message : String(e)}` };
  }
  return "faults" in got
    ? { ok: false as const, message: "the prompt was not passed: "
      + got.faults.join("; ") }
    : { ok: true as const, sheet: { ...sheet, prompt: got.prompt } };
}
