// A change that is live needs the client owner's release on record,
// for exactly the plan shown (its hash). A release for another plan,
// by another person or of another class is no release.
import { createHash } from "node:crypto";
import { type Answer, ok, refuse } from "./answer";

export type ClassId =
  | "publish-page-or-site-change" | "change-dns-and-mail-records";

export type ReleaseRecord = {
  classId: ClassId; by: "client-owner"; planHash: string; at: string;
};

/** A stable hash of any plain value, keys sorted. */
export function hashOf(v: unknown): string {
  const norm = (x: unknown): unknown => Array.isArray(x) ? x.map(norm)
    : x && typeof x === "object"
      ? Object.fromEntries(Object.entries(x as object).sort(
        ([a], [b]) => a < b ? -1 : 1).map(([k, y]) => [k, norm(y)])) : x;
  return createHash("sha256").update(JSON.stringify(norm(v))).digest("hex");
}

/** The exact build: every file's path and content. The client's
 * approval, the staging proof and the release all name it. */
export function fingerprintOf(
  files: readonly { path: string; bytes: Uint8Array }[],
): string {
  return hashOf(files.map((f) => [f.path,
    createHash("sha256").update(f.bytes).digest("hex")]).sort(
    ([a], [b]) => a! < b! ? -1 : 1));
}

export function checkRelease(
  r: ReleaseRecord | undefined, classId: ClassId, planHash: string,
): Answer {
  if (!r) return refuse("release-missing", `the client owner has not `
    + `released ${classId}; show them the plan and ask`, "client");
  if (r.by !== "client-owner" || r.classId !== classId) {
    return refuse("release-wrong", "that release is not the client "
      + "owner's for this kind of change", "client");
  }
  if (r.planHash !== planHash) {
    return refuse("release-stale", "the plan changed after it was "
      + "released; show the new plan and ask again", "client");
  }
  return ok({});
}
