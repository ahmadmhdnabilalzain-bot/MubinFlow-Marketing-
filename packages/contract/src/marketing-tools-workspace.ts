// `site_workspace`: the web developer writes, builds and previews a
// site of its own, in a workspace held for one task. Who may call it,
// what one task may use and the shape of each ask are data here. What
// the tool answers is data, never an instruction.
import { z } from "zod";
import { MARKETING_PATH_CHARS } from "./marketing-bounds";
import { MarketingFileRef } from "./marketing-product-ids";

/** The roles that may call `site_workspace`. */
export const MARKETING_WORKSPACE_CALLERS = ["web-developer"] as const;

/** What one task may use of its workspace; failed calls are counted. */
export const MARKETING_WORKSPACE_LIMITS = {
  callsPerTask: 400,
  buildsPerTask: 20,
  installsPerTask: 8,
  previewsPerTask: 10,
  /** Client files copied into the workspace by `import`. */
  importsPerTask: 60,
  /** The largest client file one `import` may copy, in bytes. */
  maxImportBytes: 25_000_000,
  maxPathChars: MARKETING_PATH_CHARS,
  /** The longest file one `write` may hold, in characters. */
  maxFileChars: 200_000,
  maxInstallPackages: 15,
  /** Characters of one answer (a file, a log) before it is cut. */
  answerChars: 12_000,
} as const;

/** The file types `import` brings in (art, motion, models, sound). */
export const MARKETING_IMPORT_EXTENSIONS = ["png", "jpg", "jpeg", "webp",
  "avif", "svg", "mp4", "webm", "glb", "gltf", "bin", "ktx2", "hdr",
  "exr", "ogg", "mp3", "wav", "json"] as const;

const Path = z.string().min(1)
  // bound: path
  .max(MARKETING_WORKSPACE_LIMITS.maxPathChars);

/** One package to install: exact version, from the allowlist. */
export const MarketingWorkspacePackage = z.strictObject({
  // bound: path
  name: z.string().min(1).max(100),
  version: z.string().regex(/^\d+\.\d+\.\d+$/, "an exact version"),
});

/** Each act with exactly the fields it takes. */
const WorkspaceActs = z.discriminatedUnion("act", [
  z.strictObject({ act: z.literal("write"), path: Path,
    // bound: security: a sandbox file
    content: z.string().max(MARKETING_WORKSPACE_LIMITS.maxFileChars) }),
  z.strictObject({ act: z.literal("read"), path: Path,
    // bound: id: which part of a long file
    part: z.number().int().min(1).max(10_000).optional() }),
  z.strictObject({ act: z.literal("list"), dir: Path.optional() }),
  z.strictObject({ act: z.literal("remove"), path: Path }),
  /** Copy a starter of your skills, `<skill>/<dir>`, into the workspace. */
  z.strictObject({ act: z.literal("seed"), from: Path,
    to: Path.optional() }),
  z.strictObject({ act: z.literal("install"),
    packages: z.array(MarketingWorkspacePackage)
      // bound: security: packages one install may add
      .max(MARKETING_WORKSPACE_LIMITS.maxInstallPackages) }),
  /** Copy a client file (made by another tool) into the workspace. A
   * frame set (`.tar`) is unpacked into the folder `path`. */
  z.strictObject({ act: z.literal("import"), ref: MarketingFileRef,
    path: Path }),
  z.strictObject({ act: z.literal("build") }),
  z.strictObject({ act: z.literal("preview") }),
]);

const WORKSPACE_ACTS = ["write", "read", "list", "remove", "seed",
  "install", "import", "build", "preview"] as const;

/**
 * `site_workspace`: one act on the task's workspace. Agents see this
 * flat shape, which keeps the schema short in every agent file; the
 * pipe then holds each act to exactly its own fields.
 */
export const MarketingWorkspaceInput = z.strictObject({
  act: z.enum(WORKSPACE_ACTS),
  path: Path.optional(),
  // bound: id: which part of a long answer
  part: z.number().int().min(1).max(10_000).optional(),
  // bound: security: a sandbox file
  content: z.string().max(MARKETING_WORKSPACE_LIMITS.maxFileChars)
    .optional(),
  dir: Path.optional(),
  ref: MarketingFileRef.optional(),
  from: Path.optional(),
  to: Path.optional(),
  packages: z.array(MarketingWorkspacePackage)
    // bound: security: packages one install may add
    .max(MARKETING_WORKSPACE_LIMITS.maxInstallPackages).optional(),
}).pipe(WorkspaceActs);
export type MarketingWorkspaceInput =
  z.output<typeof MarketingWorkspaceInput>;

/** The id of a preview: `pv_` and 24 hex characters. */
export const MARKETING_PREVIEW_ID = /^pv_[0-9a-f]{24}$/;

/** A preview address: its id, then an optional path inside it. */
export const MARKETING_PREVIEW_ADDRESS = /^(pv_[0-9a-f]{24})(\/[^\s?#]*)?$/;
