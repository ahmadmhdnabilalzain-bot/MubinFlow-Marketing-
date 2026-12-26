// A model session that runs every generation through the five-step
// loop (LEDGER 4ty): the run is the draft, Opus reviews what it filed,
// a second run applies the adjustments, and only then is it filed. The
// loop itself is tools/lib/gen-loop-session.mjs.
import { loopSession as loop } from "../../../tools/lib/gen-loop-session.mjs";
import type { ModelSession } from "./types";

import { chatSession as chat } from "../../../tools/lib/gen-loop-chat.mjs";

export type LoopSessionOptions = { services?: string[]; service?: string;
  ask?: (a: unknown) => Promise<unknown>; config?: unknown;
  pool?: (j: unknown) => unknown };

/** `inner`, with each generation run through the loop. While the
 * review is held (4ts) a run is made, nothing is filed, and the run
 * ends as an error that says so. */
export const loopSession = (inner: ModelSession,
  o: LoopSessionOptions = {}): ModelSession => loop(inner, o);

export type ChatSessionOptions = LoopSessionOptions & {
  gate?: (text: string) => string[];
  onRecord?: (record: unknown) => void };

/** `inner`, with each client chat reply on the loop: the owner's rules in
 * the first message, Sonnet drafts live, the Opus review wired but off
 * while the owner's hold (4ua) stands. `gate` is the owner-terms gate. */
export const chatSession = (inner: ModelSession,
  o: ChatSessionOptions = {}): ModelSession => chat(inner, o);
