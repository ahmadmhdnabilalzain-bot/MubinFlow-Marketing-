// The check on a delivered picture or video frames: text contrast
// and text and logo inside the platform's safe zone, within the rules
// we hold. A profile with no safe zone is said so, never passed as safe.
import { contrastFinding, readContrast } from "./safe-contrast";
import type {
  Finding, FrameResult, PieceInput, Rect,
} from "./safe-types";
import { zoneFindings, zoneFor } from "./safe-zone";

export type SafeOptions = {
  /** Use this zone instead of the profile's (a stated safe area). */
  zone?: Rect;
};

export type SafeReport = {
  profile: string;
  ok: boolean;
  frames: FrameResult[];
  notes: string[];
};

export function checkFrame(profileId: string, p: PieceInput,
  o: SafeOptions = {}): FrameResult {
  const zone = o.zone ?? zoneFor(profileId, p.image.w, p.image.h);
  const findings: Finding[] = [];
  const rows: FrameResult["contrast"] = [];
  for (const e of p.elements.filter((x) => x.kind === "text")) {
    const c = readContrast(p.image, e);
    const f = contrastFinding(e, c);
    if (f) findings.push(f);
    if (c) rows.push({ element: e.id, ...c });
  }
  if (zone) findings.push(...zoneFindings(p.elements, zone));
  return { frame: p.frame, ok: findings.length === 0, findings,
    contrast: rows, zone };
}

/** One picture, or the sampled frames of a video: every frame must
 * pass. */
export function checkPiece(profileId: string, frames: PieceInput[],
  o: SafeOptions = {}): SafeReport {
  if (frames.length === 0) throw new Error("no frame to check");
  const results = frames.map((f) => checkFrame(profileId, f, o));
  const notes: string[] = [];
  if (results.every((r) => r.zone === null)) {
    notes.push(`${profileId} states no safe zone: only contrast was `
      + "checked; confirm with the platform");
  }
  return { profile: profileId, ok: results.every((r) => r.ok),
    frames: results, notes };
}
