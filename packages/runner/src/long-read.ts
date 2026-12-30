// What is too long for one call is read in parts, never left out
// (LEDGER 5dp): the start and the end go in the first message, the
// rest is read with `read_rest`, and the agent may not answer until it
// has read every part.
import type { SessionTool } from "./types";

/** A first message up to this long goes in whole. */
export const LONG_FIRST = 200_000;
/** One part: what a tool answer can carry whole. */
const PART = 20_000;

const TOOL: SessionTool = { name: "read_rest",
  description: "Read one part of the message that was too long to show "
    + "at once. Read every part before you answer.",
  inputSchema: { type: "object", properties: {
    part: { type: "integer", description: "which part, from 1" } },
  required: ["part"], additionalProperties: false } };

export type LongRead = {
  first: string; tools: SessionTool[]; parts: number;
  /** The text of a part, or undefined when there is no such part. */
  read(part: number): string | undefined;
  /** The first part not yet read, or undefined when all are. */
  unread(): number | undefined;
};

export function longRead(first: string): LongRead {
  const parts: string[] = [];
  if (first.length > LONG_FIRST) {
    const keep = LONG_FIRST / 2;
    for (let at = keep; at < first.length - keep; at += PART) {
      parts.push(first.slice(at, Math.min(at + PART, first.length - keep)));
    }
  }
  const seen = new Set<number>();
  return {
    parts: parts.length,
    tools: parts.length > 0 ? [TOOL] : [],
    first: parts.length === 0 ? first : `${first.slice(0, LONG_FIRST / 2)}`
      + `\n[${parts.length} parts of this message are not shown here. `
      + "Call read_rest with each part before you answer.]\n"
      + first.slice(-LONG_FIRST / 2),
    read: (n) => {
      if (parts[n - 1] !== undefined) seen.add(n);
      return parts[n - 1];
    },
    unread: () => parts.findIndex((_, i) => !seen.has(i + 1)) + 1
      || undefined,
  };
}
