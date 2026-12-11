// The shape of a change set. A change names one field of one record,
// the value it holds now and the value proposed; a set carries a
// digest of its changes, and an approval is only valid for that
// digest, so an edit after the client said yes voids the yes.
import { createHash } from "node:crypto";
import type { MarketingRefusal } from "@payroll/marketing/marketing";
import type { Code } from "./call";
import type { Target } from "./fields";

export type Kind = "title" | "meta-description" | "heading" | "alt-text"
  | "internal-link" | "redirect";

export type Change = {
  id: string; kind: Kind;
  target: { type: Target["type"] | "redirect"; id: number };
  field: string; before: unknown; after: unknown;
  /** What the client reads before saying yes. */
  diff: string;
};

export type ChangeSet = {
  id: string; client: string; changes: Change[]; digest: string;
  approval?: { by: string; at: string; digest: string };
};

export const digestOf = (changes: Change[]): string => createHash("sha256")
  .update(JSON.stringify(changes)).digest("hex");

/** Whether the set carries the client's yes for exactly these changes. */
export function isApproved(set: ChangeSet): boolean {
  const d = digestOf(set.changes);
  return set.digest === d && !!set.approval?.by
    && set.approval.digest === d;
}

/** What one request turns into while a set is being proposed. */
export type Made = { change: Omit<Change, "id">; seen?: [string, string] }
  | { err: MarketingRefusal<Code> };
