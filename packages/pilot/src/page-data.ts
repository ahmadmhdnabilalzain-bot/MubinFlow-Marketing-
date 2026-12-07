// Everything the page shows, read from the run folder alone: the
// decisions file, the host's records and the driver's own notes.
import type { RunEvent } from "@payroll/marketing-runner";
import { openFileHost } from "@payroll/marketing-host-file";
import { marketingTestClock } from "@payroll/marketing/marketing";
import { readDecisions, type Decisions } from "./decisions";
import {
  hostDir, readAttached, readEntered, readReads, readWalks,
  type Attached, type Entered, type FileNote, type WalkNote,
} from "./ledger";
import { readRuns } from "./sinks";

type Rec = Record<string, any>;

/** One attempt at a task, as the sink kept it. */
export type Attempt = { file: string; events: RunEvent[] };

/** What the page is made from. */
export type RunData = {
  decisions: Decisions | undefined; client: string;
  docs: { key: string; at: string; record: Rec }[];
  tasks: { task: Rec; run: Rec[]; attempts: Attempt[] }[];
  media: { jobs: Rec[]; assets: Rec[]; analyses: Rec[] };
  /** What the client wrote at intake, with the notes sorted. */
  intake: Rec | undefined;
  /** Each use of "let the expert decide", as the product kept it. */
  expertUses: Rec[];
  entered: Entered[]; walks: WalkNote[]; budgets: Rec[];
  /** How the reader read each attached file, and which file it was. */
  reads: FileNote[]; attached: Attached[];
  audit: Rec[]; files: Map<string, Uint8Array>;
  /** What was read of public accounts, and the machine's targets. */
  figures: { accounts: Rec[]; posts: Rec[]; targets: Rec | undefined };
};

async function all(store: any, client: string, name: string):
  Promise<Rec[]> {
  const l = await store.list(client, name);
  return l.ok ? l.records.map((r: Rec) => r.record) : [];
}

/** Reads the folder. Opens the host, so a running driver refuses it. */
export async function gather(folder: string): Promise<
  { ok: true; data: RunData } | { ok: false; message: string }> {
  const read = readDecisions(folder);
  const r = await openFileHost(hostDir(folder),
    { clock: marketingTestClock().port });
  if (!r.ok) return { ok: false, message: `${r.code}: ${r.message}` };
  const { store, audit, files } = r.host.ports;
  try {
    const clients = await store.operatorViewClientIds();
    const client = read.ok ? read.decisions.client
      : clients.ok ? clients.clients[0] ?? "" : "";
    const tasks = await all(store, client, "task");
    const runs = await all(store, client, "agent-run");
    const docs = (await all(store, client, "document")).map((d) => {
      const made = tasks.filter((t) => t.artifact === d.envelope.artifact
        && t.version === d.envelope.version)
        .map((t) => String(t.createdAt)).sort()[0];
      return { key: `${d.envelope.artifact}@${d.envelope.version}`,
        at: made ?? `${d.envelope.date}T00:00:00Z`, record: d };
    }).sort((a, b) => a.at.localeCompare(b.at));
    const media = { jobs: await all(store, client, "media-job"),
      assets: await all(store, client, "media-asset"),
      analyses: await all(store, client, "analysis") };
    const intake = (await all(store, client, "intake"))[0];
    const expertUses = await all(store, client, "expert-use");
    const kept = new Map<string, Uint8Array>();
    for (const a of media.analyses) {
      for (const f of a.parts?.frames?.frames ?? []) {
        const g = await files.read(client, f.ref);
        if (g.ok) kept.set(f.ref, g.bytes);
      }
    }
    const figures = { accounts: await all(store, client, "public-account"),
      posts: await all(store, client, "public-post"),
      targets: (await all(store, client, "targets"))[0] };
    const a = await audit.list(client);
    return { ok: true, data: { decisions: read.ok ? read.decisions
      : undefined, client, docs,
    tasks: tasks.sort((x, y) => String(x.createdAt)
      .localeCompare(String(y.createdAt))).map((task) => ({ task,
      run: runs.filter((x) => x.task === task.id),
      attempts: readRuns(folder, task.id) })),
    media, intake, expertUses, entered: readEntered(folder),
    walks: readWalks(folder), reads: readReads(folder),
    attached: readAttached(folder),
    budgets: await all(store, client, "period-budget"),
    audit: (a as any).entries ?? [], files: kept, figures } };
  } finally { await r.host.close(); }
}
