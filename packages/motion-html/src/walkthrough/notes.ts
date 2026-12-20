// LEDGER 4pk: reference notes teach, they are never templates. Every
// word a spec puts in a film (anchors, art direction, labels, quoted
// words) is checked against the reference notes when the spec is
// accepted; one note holding more than 10% of it refuses the spec.
import {
  marketingRefuseCopiedNote, type MarketingMotionNote,
} from "@payroll/contract";
import type { WalkthroughSpec } from "./spec";

export type NoteCheck = {
  notes: readonly MarketingMotionNote[];
  sections: readonly string[];
  /** Hashes of notes of the same client's own films (exempt). */
  own?: readonly string[];
};

/** Everything the spec says in words, as one text. */
export function walkthroughText(s: WalkthroughSpec): string {
  const labels = s.choreography.beats.flatMap((b) =>
    b.verb === "callout" ? [b.label] : []);
  return [s.anchors.opening, s.anchors.end ?? "", ...s.anchors.refs,
    s.art.material, s.art.lighting, ...labels,
    ...s.words.map((w) => w.text)].join(". ");
}

export function refuseCopiedWalkthrough(s: WalkthroughSpec,
  c: NoteCheck | undefined): void {
  if (!c) {
    throw new Error("refused (LEDGER 4pk): no reference-note check was "
      + "supplied for this spec; every spec is held against the notes");
  }
  marketingRefuseCopiedNote(walkthroughText(s), c.notes, c.sections,
    c.own ?? []);
}
