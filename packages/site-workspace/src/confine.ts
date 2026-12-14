// Where a path may lead: inside the workspace and nowhere else. A path
// is relative, plain, and checked as text first (no `..`, no absolute
// or drive path, no backslash, no odd characters); then, as it is
// used, the real place it reaches is checked to lie inside the root,
// so that a symbolic link made by a build cannot lead out.
import { lstatSync, realpathSync } from "node:fs";
import path from "node:path";
import { WORKSPACE_LIMITS } from "./limits";

/** A refusal the model reads as data. */
export type RefusalCode = "bad-input" | "not-found" | "over-size"
  | "refused" | "not-ready" | "over-quota" | "build-failed" | "internal";

export class WorkspaceRefusal extends Error {
  constructor(readonly code: RefusalCode, message: string) {
    super(message);
  }
}

const SEGMENT = /^[A-Za-z0-9._@+()[\]-]+$/;
/** Names no one writes: they steer tools or reach outside. */
const RESERVED = new Set([".git", ".npmrc", ".yarnrc", ".yarnrc.yml",
  ".pnpmfile.cjs", ".pnp.cjs", ".bashrc", ".profile"]);

/** The path as plain segments, or a refusal saying why not. */
export function segmentsOf(rel: unknown): string[] {
  if (typeof rel !== "string" || rel === "" || rel.includes("\0")) {
    throw new WorkspaceRefusal("bad-input", "a path is plain text");
  }
  if (rel.startsWith("/") || /^[A-Za-z]:/.test(rel) || rel.includes("\\")) {
    throw new WorkspaceRefusal("bad-input", "a path is relative to the "
      + "workspace: no leading slash, drive or backslash");
  }
  const parts = rel.replace(/\/+$/, "").split("/");
  if (parts.length > WORKSPACE_LIMITS.maxDepth) {
    throw new WorkspaceRefusal("bad-input", "the path is too deep");
  }
  for (const s of parts) {
    if (s === "" || s === "." || s === "..") {
      throw new WorkspaceRefusal("bad-input", "no `.`, `..` or empty "
        + "part in a path");
    }
    if (s.length > WORKSPACE_LIMITS.maxSegmentChars || !SEGMENT.test(s)
      || RESERVED.has(s)) {
      throw new WorkspaceRefusal("bad-input", `not an allowed name: `
        + `${s.slice(0, 40)}`);
    }
  }
  return parts;
}

const within = (root: string, p: string) =>
  p === root || p.startsWith(`${root}${path.sep}`);

/** The place on disk for a relative path, checked against the root as
 * it really is: the deepest part that exists is resolved, and the last
 * part must not itself be a link. */
export function resolveIn(root: string, rel: string): string {
  const parts = segmentsOf(rel);
  const real = realpathSync(root);
  const abs = path.join(real, ...parts);
  let probe = abs;
  for (;;) {
    try {
      const st = lstatSync(probe);
      if (probe === abs && st.isSymbolicLink()) {
        throw new WorkspaceRefusal("refused", "a link is not a file here");
      }
      break;
    } catch (e) {
      if (e instanceof WorkspaceRefusal) throw e;
      if ((e as { code?: string }).code !== "ENOENT") throw e;
      probe = path.dirname(probe);
    }
  }
  if (!within(real, realpathSync(probe))) {
    throw new WorkspaceRefusal("refused", "that path leaves the workspace");
  }
  return abs;
}

/** A client or task id as one folder name, or a refusal. */
export function folderName(id: string): string {
  if (!/^[A-Za-z0-9][A-Za-z0-9._-]{0,119}$/.test(id) || id.includes("..")) {
    throw new WorkspaceRefusal("bad-input", "not a usable id");
  }
  return id;
}
