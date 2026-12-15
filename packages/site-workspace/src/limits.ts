// What one workspace and one preview may hold. The counts of what a
// task may *do* (calls, builds, installs) are the contract's.

/** Limits on the files of one workspace (without `node_modules` and
 * `dist`, which the build makes). */
export const WORKSPACE_LIMITS = {
  maxBytes: 40_000_000,
  maxFiles: 1000,
  /** One text file written or read by the agent. */
  maxFileBytes: 400_000,
  /** A starter's caps, as the pack validator holds them. */
  maxSeedFileBytes: 8_000_000,
  maxSeedBytes: 20_000_000,
  maxDepth: 12,
  maxSegmentChars: 100,
  /** Files and bytes of one built `dist/` kept as a preview. */
  maxDistFiles: 1500,
  maxDistBytes: 60_000_000,
  /** Characters of a build log kept in an answer. */
  maxLogChars: 6_000,
  /** The most files `list` names. */
  maxListed: 500,
  /** One file brought in by `import`. */
  maxImportBytes: 25_000_000,
  /** The gzip tar `packPreview` may answer. */
  maxPackBytes: 8_000_000,
} as const;

export type WorkspaceLimits = { -readonly [K in keyof typeof
  WORKSPACE_LIMITS]: number };

/** What one task may do: counted by the workspace, failed ones too. */
export type TaskLimits = { calls: number; builds: number;
  installs: number; previews: number; imports?: number };

/** Imports a task may make when its limits name none. */
export const DEFAULT_IMPORTS = 60;

/** Seconds a job may run, by phase. */
export const JOB_SECONDS = { install: 300, ci: 300, build: 240 } as const;
