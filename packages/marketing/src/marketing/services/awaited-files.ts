// The client's own files a signed still plan names and we do not have
// yet. Code never judges what a file shows. Once any file of the
// client's comes after the plan's seat began, the wait is ours: the
// seat reads it, and either names it in the plan's next version or says
// in words what is still missing (LEDGER 4rg).
import type { MarketingStoreOps } from "../ports";
import { MARKETING_CLIENT_CHATS } from "./consent-chats";

/** A file the client gave us, and what the reading of it saw. */
export type MarketingClientFile = { name: string; ref: string;
  at: string; read?: boolean; saw?: string };

export type MarketingAwaitedFile = { key: string; file: string;
  /** The seat's words for what is still missing. */
  missing?: string | undefined;
  jobNumber?: string | undefined; period?: string | undefined;
  version: number;
  /** When the plan that asks was signed. */
  since: string;
  /** Files that came after its seat began: ours to read. */
  unread: number };

type Route = { route?: string; file?: string; missing?: string };
type Plan = { routes?: Route[] };
const SIGNED = ["signed-off", "released"];
const plain = (name: string) => name.trim().toLowerCase();
type Store = Pick<MarketingStoreOps, "list">;

/** Every file the client gave us, through the chat or an upload. */
export async function marketingClientFiles(store: Store,
  client: string): Promise<MarketingClientFile[]> {
  const chats = await store.list(client, "intake-chat");
  const assets = await store.list(client, "asset-record",
    (x) => x.origin === "client-supplied");
  if (!chats.ok || !assets.ok) {
    throw new Error("the client's files could not be read");
  }
  return [...chats.records.flatMap((r) => r.record.uploads.map((u) => ({
    name: u.name, ref: u.ref, at: u.at, read: u.read,
    ...(u.summary ? { saw: u.summary } : {}) }))),
  ...assets.records.flatMap((r) => r.record.upload
    ? [{ name: r.record.upload.replace(/^uploads\//, ""),
      ref: r.record.upload, at: r.record.at }] : [])];
}

/** The last time the client wrote in any chat of theirs. */
export async function marketingLastClientTurn(store: Store,
  client: string): Promise<string | undefined> {
  const out: string[] = [];
  for (const name of MARKETING_CLIENT_CHATS) {
    const l = await store.list(client, name);
    if (!l.ok) throw new Error(`${name}: ${l.message}`);
    out.push(...l.records.flatMap((r) => r.record.turns
      .filter((t) => t.from === "client").map((t) => t.at)));
  }
  return out.sort().at(-1);
}

/** Whether a route's file is one we hold, and nothing is missing. */
export const marketingFileMet = (r: Route,
  have: readonly MarketingClientFile[]) => !r.missing && have.some((f) =>
  plain(f.name) === plain(r.file ?? "") || f.ref === r.file);

/** The newest version of each piece's plan. */
async function plans(store: Store, client: string) {
  const l = await store.list(client, "document", (d) =>
    d.envelope.artifact === "production-plan" && d.key !== undefined);
  if (!l.ok) throw new Error("the plans could not be read");
  const signed = l.records.map((r) => r.record)
    .filter((d) => SIGNED.includes(d.envelope.status));
  const latest = new Map<string, (typeof signed)[number]>();
  for (const d of signed) {
    const of = `${d.jobNumber ?? ""}/${d.period ?? ""}/${d.key}`;
    const was = latest.get(of);
    if (!was || d.envelope.version > was.envelope.version) latest.set(of, d);
  }
  const all = [...latest.values()];
  // a version that names the order replaces the one that named none
  return all.filter((d) => d.jobNumber || !all.some((x) => x !== d
    && x.key === d.key && x.period === d.period
    && x.envelope.version > d.envelope.version));
}

/** The awaited files of a client. */
export async function marketingAwaitedFiles(store: Store,
  client: string): Promise<{ files: MarketingAwaitedFile[] }> {
  const named = (await plans(store, client)).flatMap((d) =>
    ((d.body as Plan).routes ?? []).filter((r) =>
      r.route === "supplied-by-client" && r.file)
      .map((r) => ({ d, r })));
  if (named.length === 0) return { files: [] };
  const have = await marketingClientFiles(store, client);
  const open = named.filter(({ r }) => !marketingFileMet(r, have));
  if (open.length === 0) return { files: [] };
  const tasks = await store.list(client, "task", (t) =>
    t.artifact === "production-plan");
  if (!tasks.ok) throw new Error("the plans' tasks could not be read");
  return { files: open.map(({ d, r }) => {
    const began = tasks.records.map((t) => t.record).filter((t) =>
      t.key === d.key && t.version === d.envelope.version
      && (t.period === undefined || t.period === d.period))
      .map((t) => t.createdAt).sort()[0]
      ?? `${d.envelope.date}T23:59:59+04:00`;
    return { key: d.key!, file: r.file!, missing: r.missing,
      jobNumber: d.jobNumber, period: d.period,
      version: d.envelope.version,
      since: `${d.envelope.date}T00:00:00+04:00`,
      unread: have.filter((f) => Date.parse(f.at) > Date.parse(began))
        .length };
  }) };
}
