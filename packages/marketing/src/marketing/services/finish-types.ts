// What `film_finish` is given by its host: a runner that finishes a
// film on an engine, the job table that holds each act while it runs,
// and the data that chooses the engine. The marketing package knows no
// editing program: the runner is another package's.
import type { MarketingFinishingAct } from "@payroll/contract";

export type FinishEngineId = MarketingFinishingAct["engine"];
export type FinishAct = Exclude<MarketingFinishingAct["act"], never>;

/** One act, as the runner is asked for it. Files are by reference. */
export type FinishRequest = {
  client: string; piece: string; act: FinishAct;
  pass: MarketingFinishingAct["pass"]; engine: FinishEngineId;
  timeline: string; profile?: string; times?: number[];
  /** `export`: the film's frame-rate class (rule 5ai); none is refused. */
  rateClass?: "animation" | "cinematic" | "film";
  /** `export-picture`: the placements, and what the host read of the
   * signed plan and design: the ratios designed, the brand colours. */
  profiles?: string[]; designedRatios?: string[];
  brandColours?: { name: string; hex: string }[];
};

/** One file of a picture export, stored. */
export type FinishPicture = { profile: string; slide: number;
  ref: string; ratio: string; width: number; height: number;
  from: "master" | "re-rendered"; encoding: string };

/** What the runner gives back; the host stores nothing else of it. */
export type FinishOutput = {
  file?: string; frames: { ref: string; atMs: number }[];
  measures: Record<string, unknown>; device: string; machineMs: number;
  /** The delivery profile the file passed, for an export. */
  delivered?: string;
  /** The named stills of the exported timeline. */
  holds?: { from: number; to: number; name: string }[];
  /** The files of a picture export, each through its own profile. */
  pictures?: FinishPicture[];
};

export type FinishAnswer =
  | { ok: true; out: FinishOutput }
  | { ok: false; code: "not-connected" | "refused" | "failed";
    message: string };

/** The runner of a host: it never throws; a failure is an answer. */
export type FinishRunner = (r: FinishRequest) => Promise<FinishAnswer>;

export type FinishState = "running" | "done" | "refused" | "failed"
  | "not-connected";

/** One act held as a job: its key makes the call act once. */
export type FinishJob = {
  id: string; client: string; piece: string; key: string;
  act: FinishAct; engine: FinishEngineId; state: FinishState;
  at: string; message?: string; out?: FinishOutput;
  /** The job and period that asked (`marketingWorkScope`); a job kept
   * before this was written has none. */
  scope?: string;
  /** What the viewer made of an exported file. */
  looked?: "usable" | "problem" | "not-available"; found?: string[];
};

/** What a job needs to run in another process than the one that
 * asked: the job, the input of the act and the run that asked. All of
 * it is plain data, so a queue can hold it and a worker can run it
 * again after a restart. */
export type FinishPayload = {
  job: FinishJob; run: import("./toolhost-types").MarketingToolRun;
  input: { piece: string; timeline: string; profile?: string;
    profiles?: string[]; times?: number[] };
};

/** The jobs of finishing. The memory one runs the work in the
 * process; a queue-backed one holds `again` as a unit and the work is
 * done by a worker (`marketingFinishAct`), once and only once. */
export interface FinishJobs {
  byKey(client: string, piece: string, key: string, scope: string):
  Promise<FinishJob | null>;
  byId(client: string, id: string): Promise<FinishJob | null>;
  /** Holds the job and starts its work; the work settles it. */
  start(job: FinishJob, work: (j: FinishJob) => Promise<FinishJob>,
    again: FinishPayload): Promise<void>;
  /** Resolves when the job is no longer running. */
  wait(client: string, id: string): Promise<FinishJob | null>;
}

/** Jobs held in memory; a claim by key is atomic in the process. */
export function marketingMemoryFinishJobs(): FinishJobs {
  const jobs = new Map<string, FinishJob>();
  const running = new Map<string, Promise<void>>();
  const k = (c: string, id: string) => `${c}/${id}`;
  return {
    byKey: async (c, p, key, scope) => [...jobs.values()].find((j) =>
      j.client === c && j.piece === p && j.key === key
      && j.scope === scope) ?? null,
    byId: async (c, id) => jobs.get(k(c, id)) ?? null,
    async start(job, work) {
      jobs.set(k(job.client, job.id), job);
      running.set(k(job.client, job.id), work(job).then((d) => {
        jobs.set(k(job.client, job.id), d);
      }, (e) => {
        jobs.set(k(job.client, job.id), { ...job, state: "failed",
          message: String((e as Error)?.message ?? e) });
      }));
    },
    async wait(c, id) {
      await running.get(k(c, id));
      return jobs.get(k(c, id)) ?? null;
    },
  };
}

/** The engines of the finish, as data: which one does what, and when. */
export const MARKETING_FINISH_ENGINES = [
  { engine: "blender" as const, use: "the default for every act",
    needs: "nothing the host must say", draftOnly: false },
  { engine: "resolve" as const, use: "the finish, where the host says "
    + "it is installed and licensed", needs: "host: resolve installed "
    + "and licensed", draftOnly: false },
  { engine: "ffmpeg" as const, use: "a picture export: the act "
    + "export-picture, never a film", needs: "an act that exports a "
    + "picture", draftOnly: false },
  { engine: "draft" as const, use: "a draft to look at, never a "
    + "deliverable", needs: "an act that asks for a draft",
  draftOnly: true },
] as const;

/** What the host says about the engines it has. */
export type FinishHost = { runner?: FinishRunner; jobs?: FinishJobs;
  /** The professional engine to prefer, if the host has it. */
  resolveLicensed?: boolean };

/** The engine of an act: by the data above, never by the agent. */
export function marketingFinishEngine(act: FinishAct, draft: boolean,
  host: FinishHost | undefined): FinishEngineId {
  if (act === "export-picture") return "ffmpeg";
  if (draft && act !== "export") return "draft";
  return host?.resolveLicensed ? "resolve" : "blender";
}
