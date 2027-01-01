// The client's own files a signed still plan names and we do not have
// yet. Theirs to send: the order rules remind of them by name and close
// the order as for any wait on the client (LEDGER 4rg).
import type { MarketingStoreOps } from "../ports";

export type MarketingAwaitedFile = { key: string; file: string;
  jobNumber?: string | undefined;
  /** When the plan that names it was signed. */
  since: string };

type Plan = { routes?: { route?: string; file?: string }[] };
const SIGNED = ["signed-off", "released"];
const plain = (name: string) => name.trim().toLowerCase();

/** Every file the client gave us, by name, and when the last came. */
async function given(store: Pick<MarketingStoreOps, "list">,
  client: string) {
  const [chats, assets] = await Promise.all([
    store.list(client, "intake-chat"),
    store.list(client, "asset-record",
      (x) => x.origin === "client-supplied")]);
  if (!chats.ok || !assets.ok) {
    throw new Error("the client's files could not be read");
  }
  const uploads = chats.records.flatMap((r) => r.record.uploads);
  const names = [...uploads.map((u) => u.name),
    ...assets.records.flatMap((r) => r.record.upload
      ? [r.record.upload.replace(/^uploads\//, "")] : [])];
  const at = [...uploads.map((u) => u.at),
    ...assets.records.map((r) => r.record.at)].sort().at(-1);
  return { names: new Set(names.map(plain)), last: at };
}

/** The awaited files of a client, and when they last sent any file. */
export async function marketingAwaitedFiles(
  store: Pick<MarketingStoreOps, "list">, client: string):
  Promise<{ files: MarketingAwaitedFile[]; lastSent?: string }> {
  const l = await store.list(client, "document", (d) =>
    d.envelope.artifact === "production-plan" && d.key !== undefined);
  if (!l.ok) throw new Error("the plans could not be read");
  const latest = new Map<string, (typeof l.records)[number]["record"]>();
  for (const { record: d } of l.records) {
    const of = `${d.jobNumber ?? ""}/${d.period ?? ""}/${d.key}`;
    const was = latest.get(of);
    if (!was || d.envelope.version > was.envelope.version) latest.set(of, d);
  }
  const named = [...latest.values()]
    .filter((d) => SIGNED.includes(d.envelope.status))
    .flatMap((d) => ((d.body as Plan).routes ?? []).flatMap((r) =>
      r.route === "supplied-by-client" && r.file ? [{ key: d.key!,
        file: r.file, ...(d.jobNumber ? { jobNumber: d.jobNumber } : {}),
        since: `${d.envelope.date}T00:00:00+04:00` }] : []));
  if (named.length === 0) return { files: [] };
  const have = await given(store, client);
  return { files: named.filter((f) => !have.names.has(plain(f.file))),
    ...(have.last ? { lastSent: have.last } : {}) };
}

/** `steps` without the designs of a client's own file that has not
 * come: a designer has nothing to set, so none starts until it does. */
export async function marketingHeldForFiles<S extends { kind: string;
  artifact: string; key?: string | undefined }>(
  store: Pick<MarketingStoreOps, "list">, client: string, steps: S[],
  jobOf: (s: S) => string | undefined): Promise<S[]> {
  const design = (s: S) => s.kind === "start"
    && s.artifact === "design-deliverable" && s.key !== undefined;
  if (!steps.some(design)) return steps;
  const { files } = await marketingAwaitedFiles(store, client);
  return steps.filter((s) => !design(s) || !files.some((f) =>
    f.key === s.key && (!f.jobNumber || f.jobNumber === jobOf(s))));
}
