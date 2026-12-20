// A job, or a client with all its jobs, as a folder tree (LEDGER 4ki).
// The tree is a list of files and folders made from the Store alone,
// so every host gives the same one; the file host also writes it to
// disk. A path ending in `/` is a folder; any other has content.
import type {
  MarketingJob, MarketingJobEvent, MarketingStoredDocument,
} from "@payroll/contract";
import { marketingOk, marketingRefuse, type MarketingAnswer }
  from "../ports/common";
import type { MarketingCollection } from "../ports/collections";
import type { MarketingStoreOps } from "../ports/store";

/** One entry of a tree: a folder (no content) or a file. */
export type MarketingFolderFile = { path: string; content?: string };
type A = Promise<MarketingAnswer<{ files: MarketingFolderFile[] }, string>>;
type Row = Record<string, any>;

/** The documents that make up a job's order file, by artifact. */
export const MARKETING_ORDER_FILE_ARTIFACTS = [
  "client-brief", "research-dossier", "competitor-watch",
  "assessment-social", "assessment-copy", "assessment-design",
  "assessment-arabic", "onboarding-pack", "brand-guidelines",
] as const;

/** The same value with its keys in order, so a record reads the same
 * on every host and after a host is opened again. */
function sorted(v: unknown): unknown {
  if (Array.isArray(v)) return v.map(sorted);
  if (v && typeof v === "object") {
    return Object.fromEntries(Object.entries(v)
      .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
      .map(([k, x]) => [k, sorted(x)]));
  }
  return v;
}

const json = (v: unknown) => `${JSON.stringify(sorted(v), null, 2)}\n`;

async function rows(s: MarketingStoreOps, client: string,
  c: MarketingCollection, job?: string): Promise<Row[]> {
  const r = await s.list(client, c, (x: any) =>
    job === undefined || x.jobNumber === job);
  if (!r.ok) throw new Error(`${c} not read: ${r.message}`);
  return r.records.map((x) => x.record as Row);
}

function stepFiles(base: string, docs: Row[], steps: Row[], work: Row[]) {
  const out: MarketingFolderFile[] = [];
  for (const d of docs as MarketingStoredDocument[]) {
    const tag = [d.period, d.key].filter(Boolean).join("-");
    out.push({ path: `${base}/steps/${d.envelope.artifact}/v`
      + `${d.envelope.version}/document${tag ? `-${tag}` : ""}.json`,
    content: json(d) });
  }
  const by = (x: Row) => String(x.artifact);
  for (const a of new Set(steps.map(by))) {
    out.push({ path: `${base}/steps/${a}/record.json`,
      content: json(steps.filter((s) => by(s) === a)) });
  }
  for (const a of new Set(work.map(by))) {
    out.push({ path: `${base}/steps/${a}/tasks.json`,
      content: json(work.filter((s) => by(s) === a)) });
  }
  return out;
}

function costFile(base: string, costs: Row[]): MarketingFolderFile {
  const cents = costs.reduce((a, c) =>
    a + Number(String(c.costAed).replace(".", "")), 0);
  const aed = `${Math.trunc(cents / 100)}.${String(cents % 100)
    .padStart(2, "0")}`;
  return { path: `${base}/costs.json`, content: json({
    entries: costs, totalUsdMicros: costs.reduce((a, c) => a + c.cost, 0),
    totalAed: aed }) };
}

/** `order-file/cap.json`, the mirror of the order's cap that the usage
 * gateway reads; written only when the order holds a cap. */
export function marketingCapMirror(
  base: string, orders: Row[],
): MarketingFolderFile[] {
  const cap = orders.find((o) => typeof o.capUsd === "number")?.capUsd;
  return cap === undefined ? []
    : [{ path: `${base}/order-file/cap.json`,
      content: `${JSON.stringify({ capUsd: cap })}\n` }];
}

const LAUNCH: [MarketingCollection, string][] = [
  ["job-hosting", "hosting"], ["job-adjustment", "adjustments"],
  ["job-approval", "approvals"], ["job-live-check", "live-checks"],
  ["job-site-bar", "site-bars"],
  ["job-grant", "grants"], ["job-dns-change", "dns-changes"],
  ["job-floor", "floor"], ["job-delivery", "deliveries"],
  ["client-followup", "follow-ups"], ["client-message", "messages"]];

/** The hosting, adjustment, approval and live-check records of a
 * job (LEDGER 4lo), one file each and only when there are some. */
async function launchFiles(s: MarketingStoreOps, client: string,
  base: string, n: string): Promise<MarketingFolderFile[]> {
  const out: MarketingFolderFile[] = [];
  for (const [c, name] of LAUNCH) {
    const r = await rows(s, client, c, n);
    if (r.length) {
      out.push({ path: `${base}/launch/${name}.json`, content: json(r) });
    }
  }
  return out;
}

async function jobFiles(s: MarketingStoreOps, client: string,
  base: string, job: MarketingJob): Promise<MarketingFolderFile[]> {
  const n = job.number;
  const [orders, ofiles, docs, steps, tasks, runs, reviews, tests, media, costs,
    events] = await Promise.all(["service-order", "order-file", "document",
    "step-record",
    "task", "agent-run", "job-review", "job-test", "media-asset",
    "cost-entry", "job-history"].map(
    (c) => rows(s, client, c as MarketingCollection, n)));
  const latest = new Map<string, Row>();
  for (const d of docs as Row[]) {
    const id = d.envelope.artifact;
    if ((MARKETING_ORDER_FILE_ARTIFACTS as readonly string[]).includes(id)
      && (latest.get(id)?.envelope.version ?? 0) < d.envelope.version) {
      latest.set(id, d);
    }
  }
  return [
    { path: `${base}/job.json`, content: json(job) },
    { path: `${base}/order-file/` },
    ...(orders!.length ? [{ path: `${base}/order-file/order.json`,
      content: json(orders) }] : []),
    ...marketingCapMirror(base, orders!),
    ...ofiles!.map((o) => ({
      path: `${base}/order-file/v${o.version}/order-file.json`,
      content: json(o) })),
    ...[...latest].map(([id, d]) => ({
      path: `${base}/order-file/${id}.json`, content: json(d) })),
    ...stepFiles(base, docs!, steps!, [...tasks!, ...runs!]),
    { path: `${base}/reviews/` }, { path: `${base}/tests/` },
    { path: `${base}/media/` },
    ...reviews!.map((r) => ({
      path: `${base}/reviews/${r.artifact}-${r.id}.json`, content: json(r) })),
    ...tests!.map((t) => ({
      path: `${base}/tests/${t.id}.json`, content: json(t) })),
    ...media!.map((m) => ({
      path: `${base}/media/${m.id}.json`, content: json(m) })),
    costFile(base, costs!),
    ...await launchFiles(s, client, base, n),
    { path: `${base}/history.jsonl`, content: (events as
      MarketingJobEvent[]).map((e) => JSON.stringify(sorted(e))).join("\n")
      + (events!.length ? "\n" : "") },
  ];
}

const dirOf = (number: string, j: MarketingJob) =>
  `clients/${number}/jobs/${j.number}-${j.kind}`;

/** One job as a folder tree. */
export async function marketingJobFolder(s: MarketingStoreOps,
  client: string, jobNumber: string): A {
  const file = await s.get(client, "client-file", client);
  const job = await s.get(client, "job", jobNumber);
  if (!file.ok || !job.ok) {
    return marketingRefuse("not-found", "no such job");
  }
  const files = await jobFiles(s, client,
    dirOf(file.record.number, job.record), job.record);
  return marketingOk({ files });
}

/** A client's folder: its profile and all its jobs, by number. */
export async function marketingClientFolder(s: MarketingStoreOps,
  client: string): A {
  const file = await s.get(client, "client-file", client);
  if (!file.ok) return marketingRefuse("no-folder", "no folder yet");
  const acct = await s.get(client, "signup-account", client);
  const root = `clients/${file.record.number}`;
  const files: MarketingFolderFile[] = [{ path: `${root}/profile.json`,
    content: json({ ...file.record, ...(acct.ok ? {
      business: acct.record.business, email: acct.record.email } : {}) }) },
  { path: `${root}/jobs/` }];
  const jobs = (await rows(s, client, "job") as MarketingJob[])
    .sort((a, b) => a.n - b.n);
  for (const j of jobs) {
    files.push(...await jobFiles(s, client, dirOf(file.record.number, j),
      j));
  }
  return marketingOk({ files });
}

/** The tree as text, one line for each entry, folders first. */
export function marketingFolderTree(files: MarketingFolderFile[]): string {
  type Node = { dir: boolean; kids: Map<string, Node> };
  const top: Node = { dir: true, kids: new Map() };
  for (const f of files) {
    const parts = f.path.split("/").filter(Boolean);
    let at = top;
    parts.forEach((part, i) => {
      const dir = i < parts.length - 1 || f.path.endsWith("/");
      const kid = at.kids.get(part) ?? { dir, kids: new Map() };
      kid.dir ||= dir;
      at.kids.set(part, kid);
      at = kid;
    });
  }
  const lines: string[] = [];
  const walk = (n: Node, pre: string) => {
    const names = [...n.kids.keys()].sort((a, b) =>
      Number(n.kids.get(b)!.dir) - Number(n.kids.get(a)!.dir)
      || (a < b ? -1 : 1));
    names.forEach((name, i) => {
      const last = i === names.length - 1, kid = n.kids.get(name)!;
      lines.push(`${pre}${last ? "└── " : "├── "}${name}${
        kid.dir ? "/" : ""}`);
      walk(kid, pre + (last ? "    " : "│   "));
    });
  };
  walk(top, "");
  return lines.join("\n");
}
