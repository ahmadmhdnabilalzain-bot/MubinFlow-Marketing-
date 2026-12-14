// What one workspace and one preview may hold. The counts of what a
// task may *do* (calls, builds, installs) are the contract's.

/** Limits on the files of one workspace (without `node_modules` and
 * `dist`, which the build makes). */
export const WORKSPACE_LIMITS = {
  maxBytes: 8_000_000,
  maxFiles: 400,
  maxFileBytes: 400_000,
  maxDepth: 12,
  maxSegmentChars: 100,
  /** Files and bytes of one built `dist/` kept as a preview. */
  maxDistFiles: 1500,
  maxDistBytes: 60_000_000,
  /** Characters of a build log kept in an answer. */
  maxLogChars: 6_000,
  /** The most files `list` names. */
  maxListed: 500,
} as const;

export type WorkspaceLimits = { -readonly [K in keyof typeof
  WORKSPACE_LIMITS]: number };

/** What one task may do: counted by the workspace, failed ones too. */
export type TaskLimits = { calls: number; builds: number;
  installs: number; previews: number };

/** Seconds a job may run, by phase. */
export const JOB_SECONDS = { install: 300, build: 240 } as const;
