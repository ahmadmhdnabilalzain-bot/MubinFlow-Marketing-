// The driver's own notes, kept in the run folder next to the host:
// what was entered and when, and each walk. Plain JSON lines.
import {
  appendFileSync, existsSync, mkdirSync, readFileSync,
} from "node:fs";
import path from "node:path";

/** A decision as entered: who gave it, and when it was entered. */
export type Entered = {
  id: string; kind: string; by: string; person: string; givenAt: string;
  enteredAt: string; result: string; note?: string | undefined;
  authority?: string | undefined;
  /** Entered from the standing choice, not as a decision of its own. */
  standing?: boolean | undefined;
};

/** One walk of the orchestrator, as the driver saw it. */
export type WalkNote = {
  at: string; ran: number; stopped: number; waiting: string[];
  /** The most runs side by side in one batch of the walk. */
  beside?: number;
  boundReached: boolean; skipped: boolean;
};

export const pilotDir = (folder: string) => path.join(folder, "pilot");
export const hostDir = (folder: string) => path.join(folder, "host");
export const runsDir = (folder: string) =>
  path.join(pilotDir(folder), "runs");

function put(file: string, line: unknown): void {
  mkdirSync(path.dirname(file), { recursive: true });
  appendFileSync(file, `${JSON.stringify(line)}\n`);
}

function lines<T>(file: string): T[] {
  if (!existsSync(file)) return [];
  const out: T[] = [];
  for (const l of readFileSync(file, "utf8").split("\n")) {
    if (l.trim() === "") continue;
    try { out.push(JSON.parse(l) as T); } catch { /* a cut-off line */ }
  }
  return out;
}

const entered = (f: string) => path.join(pilotDir(f), "entered.jsonl");
const walks = (f: string) => path.join(pilotDir(f), "walks.jsonl");

/** Notes one decision as entered. */
export const noteEntered = (f: string, e: Entered) => put(entered(f), e);
/** What was entered, in order. */
export const readEntered = (f: string) => lines<Entered>(entered(f));
/** Notes one walk. */
export const noteWalk = (f: string, w: WalkNote) => put(walks(f), w);
/** The walks, in order. */
export const readWalks = (f: string) => lines<WalkNote>(walks(f));

export const viewerFile = (f: string) =>
  path.join(pilotDir(f), "viewer.jsonl");
/** Notes what the viewer saw, asked and answered. */
export const noteViewer = (f: string, e: unknown) => put(viewerFile(f), e);
/** What the viewer recorded, in order. */
export const readViewer = (f: string) => lines<Record<string, any>>(
  viewerFile(f));

const readsFile = (f: string) => path.join(pilotDir(f), "reads.jsonl");
/** What became of each file the reader was given. */
export type FileNote = { id: string; extension: string; purpose: string;
  kind: string; bytes: number; outcome: string; ms: number;
  pages: { page: number; how: string }[]; leftOut: string[];
  unreadableMarks: number; model: string | null; costMicros: number;
  fields: { field: string; value: string; page: number }[] };
/** Notes the reader's record of one file. */
export const noteRead = (f: string, r: FileNote) => put(readsFile(f), r);
/** The reader's records, in order. */
export const readReads = (f: string) => lines<FileNote>(readsFile(f));

const attachedFile = (f: string) =>
  path.join(pilotDir(f), "attached.jsonl");
/** Which file path each reader record is of (by the bytes' hash). */
export type Attached = { id: string; path: string; purpose: string };
export const noteAttached = (f: string, a: Attached) =>
  put(attachedFile(f), a);
export const readAttached = (f: string) => lines<Attached>(attachedFile(f));
