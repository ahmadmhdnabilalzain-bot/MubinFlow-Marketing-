// The port the builds run behind: a job is a phase, a folder and a
// time limit, nothing more. What command a phase is, what the job may
// reach and how it is held in is the runner's. `DockerRunner` is the
// production one; `FakeRunner` is for tests.

/** The two things a runner does. */
export type JobPhase = "install" | "build";

/** The commands of the phases. Fixed here; the agent names none. */
export const COMMANDS: Record<JobPhase, readonly string[]> = {
  install: ["npm", "install", "--ignore-scripts", "--no-audit",
    "--no-fund", "--no-update-notifier", "--save-exact"],
  build: ["./node_modules/.bin/vite", "build", "--base", "./",
    "--outDir", "dist", "--emptyOutDir"],
};

export type BuildJob = {
  phase: JobPhase;
  /** The workspace folder on the host. */
  dir: string;
  timeoutSec: number;
  /** For the log and the container's name: who and what. */
  label: string;
};

export type BuildResult = {
  ok: boolean;
  exitCode: number | null;
  timedOut: boolean;
  /** The end of what the job printed, cut. */
  output: string;
};

export interface BuildRunner {
  run(job: BuildJob): Promise<BuildResult>;
}

/** The last `max` characters of a log. */
export function tail(text: string, max: number): string {
  return text.length <= max ? text : `[cut]\n${text.slice(-max)}`;
}
