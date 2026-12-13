// Recorded answers: a model session that replays scripted actions.
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { ModelSession, SessionEnd, SessionRequest, ToolReply }
  from "@payroll/marketing-runner";
import type { Action, Task } from "../src/types";

export const SITE = path.resolve(path.dirname(fileURLToPath(
  import.meta.url)), "site");

const END: SessionEnd = { reason: "finished", turns: 1, costMicros: 10,
  usage: { inputTokens: 1, outputTokens: 1, cachedTokens: 0 } };

export type Replay = ModelSession & { seen: SessionRequest[];
  replies: ToolReply[] };

/** The nth visitor to start gets the nth script (wrapping round). */
export function replay(scripts: unknown[][]): Replay {
  const seen: SessionRequest[] = [];
  const replies: ToolReply[] = [];
  return { seen, replies, run: async (r) => {
    const mine = scripts[seen.length % scripts.length]!;
    seen.push(r);
    for (const act of mine) {
      const rep = await r.dispatch("act", act);
      replies.push(rep);
      if (/complete|Noted|out of steps|over/.test(rep.text)) break;
    }
    return END;
  } };
}

export const click = (control: string): Action =>
  ({ do: "click", control });
export const type = (field: string, text: string): Action =>
  ({ do: "type", field, text });

export const BOOK_WORDS = "Book a consultation for Tuesday.";

export const book: Task = { words: BOOK_WORDS, goal: { kind: "form",
  path: "/book", fields: { day: "Tuesday" } } };

/** The recorded way through the booking form. */
export const good = (day = "Tuesday"): Action[] => [
  click("Book a consultation"), type("Your name", "Sara"),
  type("Email address", "sara@example.com"),
  type("Preferred day", day), click("Request consultation")];
