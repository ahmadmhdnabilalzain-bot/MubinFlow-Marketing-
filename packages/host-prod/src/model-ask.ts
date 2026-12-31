// The host's model door (LEDGER 4sk, 4kg, 4us): one call by a seat
// through the knowledge door and the usage gateway, on the session (no
// Anthropic API key before launch). Made once here so the search order
// and the ads order's creative maker share it, each under a job of its
// own with its own cap.
import { marketingModelNow } from "@payroll/contract/ruling";
import { marketingPointsNow } from "@payroll/contract/holding";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import type { Ask } from "./search-doors";
import { modelForRole }
  from "../../../tools/lib/seat-model.mjs";

// what a door's seat makes, by the service it files under (4zn)
const ACTIONS: Record<string, string[]> = {
  "seo-geo": ["keyword-research", "article-answer"],
  "paid-social": ["ad-copy"] };
// what a specialist's decision opens, by the decision
const DECISIONS = { "click-cap": ["ad-bid"] };

type Env = Record<string, string | undefined>;
export const REPO = path.resolve(import.meta.dirname, "../../..");

/** The job a door is metered under, the variable that sets its cap
 * in USD, and the service its generations are filed under. */
export type AskOpts = { job?: string; capEnv?: string;
  service: string };
type Metered = Omit<AskOpts, "service">;
/** A reader judges (a read). `channel`: the talk the reading belongs
 * to (talk-channels.json). The door opens the pool of the service it
 * reads for, so it too names one. */
export type ReadOpts = Metered & { channel: string;
  service: string | readonly string[];
  order?: string | undefined; preBrief?: boolean | undefined };

type Usage = { withUsage: Function;
  jobDir: (r: string, j: string) => string | null;
  writeCap: (d: string, c: number) => void;
  readCap: (d: string) => number | null };
type Claude = { claudeAsk: (a: { model: string; system: string;
  task: string; channel?: string; work?: string;
  files?: readonly { name: string; bytes: Uint8Array }[];
  notesRoot?: string; actions?: string[] }) => Promise<{ text: string }> };
const load = <T>(file: string) => import(pathToFileURL(path.join(REPO,
  file)).href) as Promise<T>;

/** The model a roster seat runs on (org/runtime.json); any other role
 * is refused before a call is made. */
export function seatModel(role: string): string {
  const model = modelForRole(role, "");
  if (!model) throw new Error(`role "${role}" is not on the roster`);
  return model;
}

/** The metered job a door runs under: a folder of its own under the
 * jobs root with a cap in USD, refused past it; null where the jobs
 * root or the command line door is not there. */
async function metered(env: Env, o: Metered) {
  const root = env.MF_JOBS_ROOT;
  if (!root || !fs.existsSync(path.join(REPO, "tools/lib/claude-ask.mjs"))) {
    return null;
  }
  const u = await load<Usage>("tools/lib/usage.mjs");
  const c = await load<Claude>("tools/lib/claude-ask.mjs");
  const job = o.job ?? env.MARKETING_SEARCH_JOB ?? "INT-search-orders";
  const dir = u.jobDir(root, job);
  if (!dir) throw new Error(`${job}: no job folder under ${root}`);
  if (u.readCap(dir) === null) {
    u.writeCap(dir, Number(env[o.capEnv ?? "MARKETING_SEARCH_CAP_USD"]
      ?? "1"));
  }
  return { u, c, root, job };
}

/** One model call by a seat through the knowledge door and the usage
 * gateway (LEDGER 4sk, 4kg): a job of its own under the jobs root with
 * a cap in USD, refused past it. Model: Sonnet 5.6. */
export async function askOf(env: Env, o: AskOpts):
Promise<Ask | null> {
  const m = await metered(env, o);
  if (!m) return null;
  const { u, c, root, job } = m;
  const g = await load<{ generateWith: (j: unknown,
    a: (c: Record<string, unknown>) => Promise<unknown>,
    ports: { folder: { job: string; root: string } }) =>
    Promise<{ held: boolean; content: string }> }>(
    "tools/lib/gen-loop-ports.mjs");
  // a seat's text is a generation (LEDGER 4ty): the five-step loop; held
  // (4ts) it stops at the draft and throws, so nothing is final
  return async ({ role, system, task }) => {
    seatModel(role);
    const r = await g.generateWith({ id: `${job}:${role}`, kind: "text",
      service: o.service, actions: ACTIONS[o.service] ?? ["ad-copy"],
      task: `${system}\n\n${task}` }, (q) =>
      u.withUsage({ job, step: `${role}-${q.step}`, role, root,
        service: o.service }, () =>
        c.claudeAsk({ ...q,
          model: marketingModelNow(q.model as string),
          system: q.system as string,
          task: marketingPointsNow(q.task as string) })),
    { folder: { job, root } });
    // held: no try on the step; heldDraft: its row says why it waits
    if (r.held) {
      throw Object.assign(new Error("review held (4ts): the draft is not "
        + "final"), { held: true, heldDraft: true });
    }
    return r.content;
  };
}

/** A reader's one metered call, no generation loop: it judges, it
 * writes nothing the client sees (a yes-or-no reading). */
export async function readerOf(env: Env, o: ReadOpts):
Promise<Ask | null> {
  const m = await metered(env, o);
  if (!m) return null;
  const { u, c, root, job } = m;
  return async ({ role, system, task, files }) => {
    const notesRoot = await notesRootOf(files ?? []);
    try {
      return (await u.withUsage({ job, step: role, role, root,
        service: o.service, order: o.order,
        preBrief: o.preBrief }, () => c.claudeAsk({ channel: o.channel,
        model: marketingModelNow(seatModel(role)), system,
        task: marketingPointsNow(task),
        ...(files?.length ? { files } : {}),
        ...(notesRoot ? { notesRoot } : {}) }))).text;
    } finally {
      if (notesRoot) fs.rmSync(notesRoot, { recursive: true, force: true });
    }
  };
}

/** A folder holding the watcher's reports sent with films, where the
 * model door reads a film's note; none when no file carries one. */
export async function notesRootOf(files: readonly { note?: unknown }[]):
Promise<string | undefined> {
  const notes = files.map((f) => f.note).filter(Boolean);
  if (!notes.length) return undefined;
  const m = await load<{ writeNote: (n: unknown, root: string) => void }>(
    "tools/lib/motion-notes.mjs");
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "seat-notes-"));
  for (const n of notes) m.writeNote(n, dir);
  return dir;
}

/** The film watcher through the door the picture judge uses (tools/lib/
 * picture-judge.mjs): the owner's hold first, then one metered watch.
 * The note is written to a folder that is removed: the caller keeps it. */
export function filmWatchOf(env: Env, o: AskOpts) {
  type Hold = { assertStudyWatch: () => void;
    clientFilmHeld: (claimed: number) => string | null };
  const hold = () => load<Hold>("tools/lib/film-watch-hold.mjs");
  return {
    held: async (claimed: number) => (await hold()).clientFilmHeld(claimed),
    watch: async (name: string, bytes: Uint8Array) => {
      const m = await metered(env, o);
      if (!m) throw new Error("no film watcher is joined");
      const g = await load<{ MOTION_ROLE: string; MOTION_USE: string;
        describeFilm: (f: string, a: unknown) =>
        Promise<{ note: unknown }> }>("tools/lib/motion-gemini.mjs");
      const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ad-film-"));
      try {
        const file = path.join(dir, path.basename(name));
        fs.writeFileSync(file, bytes);
        const { assertStudyWatch } = await hold();
        // a client's film: claimed on its order, never in org/
        return (await g.describeFilm(file, { root: dir,
          claim: () => assertStudyWatch(), usage: { job: m.job,
          step: "motion-notes", role: g.MOTION_ROLE, use: g.MOTION_USE,
          service: o.service, root: m.root } })).note;
      } finally { fs.rmSync(dir, { recursive: true, force: true }); }
    },
  };
}

/** A decision a specialist takes, not a text: one metered call on the
 * seat's own model (org/runtime.json), or the ruling model where it is a
 * ruling (5dh), with the pages its action opens from that seat's packs.
 * No writing loop. */
export async function decideOf(env: Env, o: AskOpts &
{ decision: keyof typeof DECISIONS }): Promise<Ask | null> {
  const m = await metered(env, o);
  if (!m) return null;
  const { u, c, root, job } = m;
  return async ({ role, system, task }) => (await u.withUsage({ job,
    step: role, role, root, service: o.service }, () => c.claudeAsk({
    // the cap is what the lead confirms on that channel
    channel: "click-cap", model: marketingModelNow(seatModel(role)),
    system, task,
    actions: DECISIONS[o.decision] }))).text;
}
