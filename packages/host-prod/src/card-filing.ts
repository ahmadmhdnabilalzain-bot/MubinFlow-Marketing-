// Files the card path's two records as job documents once their step is
// signed on the order (LEDGER 4yg, 4lc), with the pictures in the
// client's file store. Safe to call again at any time: a record that is
// already filed is left, so a restart between a step and its filing
// loses nothing and files nothing twice.
import fs from "node:fs";
import path from "node:path";
import { MarketingStoredDocument } from "@payroll/contract";
import { clearMatter, fileMatter }
  from "@payroll/marketing-worker-service";
import { marketingSaveVersion } from "@payroll/marketing/marketing";
import type { ProdHost } from "./build";
import { pgRecords } from "./kv";

const DOCS = {
  "concept-cards": { author: "creative-director", from: "client-brief",
    to: ["generation-specialist", "account-manager"] },
  "card-preview": { author: "generation-specialist",
    from: "concept-cards", to: ["creative-director", "account-manager"] },
} as const;
type Name = keyof typeof DOCS;

type Card = { card: string; outcome: string; image?: string };

const readJson = (f: string) =>
  JSON.parse(fs.readFileSync(f, "utf8")) as Record<string, unknown>;

/** Which of the two records the order has finished and not filed. */
async function missing(h: ProdHost, client: string, job: string,
  orderFile: string): Promise<Name[]> {
  const signed = (readJson(orderFile)["signed"] ?? []) as string[];
  const done = (Object.keys(DOCS) as Name[]).filter((n) =>
    signed.includes(n));
  if (done.length === 0) return [];
  const l = await h.ports.store.list(client, "document", (d) =>
    d.jobNumber === job);
  if (!l.ok) throw new Error(`card records: ${l.message}`);
  const has = new Set(l.records.map((r) => r.record.envelope.artifact));
  return done.filter((n) => !has.has(n));
}

/** The preview record with each passed picture in the file store. */
async function withPictures(h: ProdHost, client: string, docs: string,
  body: Record<string, unknown>) {
  const cards: Card[] = [];
  for (const c of body["cards"] as Card[]) {
    const png = path.join(docs, "card-preview", c.card, "preview.png");
    if (c.outcome !== "passed") { cards.push(c); continue; }
    const put = await h.ports.files.put(client, { purpose: "other",
      extension: "png", bytes: new Uint8Array(fs.readFileSync(png)) });
    if (!put.ok) throw new Error(`card picture: ${put.message}`);
    cards.push({ ...c, image: put.ref });
  }
  return { ...body, cards };
}

/** The version of the record this one was read from: the newest held
 * for the job, of those the client said yes to where any is (1 where the
 * store holds none). */
async function versionRead(h: ProdHost, client: string, job: string,
  artifact: string): Promise<number> {
  const l = await h.ports.store.list(client, "document", (d) =>
    d.envelope.artifact === artifact
    && (d.jobNumber === job || d.jobNumber === undefined));
  if (!l.ok) throw new Error(`card records: ${l.message}`);
  const held = l.records.map((r) => r.record.envelope);
  const yes = held.filter((e) => e.clientApproval);
  return Math.max(1, ...(yes.length ? yes : held).map((e) => e.version));
}

function envelope(name: Name, client: string, date: string,
  read: number) {
  const d = DOCS[name];
  return { artifact: name, client, version: 1, date, author: d.author,
    status: "in-review", builtFrom: [{ artifact: d.from, version: read }],
    reviews: [], openItems: [],
    handOff: d.to.map((to) => ({ to, next: "takes the record on" })) };
}

type Pick = { card?: string; by: string; at: string; words?: string };
type Order = { job?: string; ownerPick?: Pick };

/** The client's own act, as the record that settles both cards. */
function proofOf(order: Order, pick: Pick) {
  return { name: pick.by,
    role: order.job === "client" ? "client" : "owner",
    date: pick.at.slice(0, 10), proof: proofLine(pick) };
}

/** The proof line holds 300 characters (the publishing log's own
 * ceiling); longer words stay whole on the order, and it says so. */
function proofLine(pick: Pick): string {
  const line = `picked ${pick.card} at ${pick.at}`
    + (pick.words ? `: "${pick.words}"` : "");
  const told = "… (whole words on the order)";
  return line.length <= 300 ? line
    : `${line.slice(0, 300 - told.length)}${told}`;
}

/** No seat signs a card record: the client's pick closes each one
 * (LEDGER 4yg), with the pick itself as the proof. */
async function closePicked(h: ProdHost, client: string, job: string,
  orderFile: string) {
  const order = readJson(orderFile) as Order;
  const pick = order.ownerPick;
  if (!pick?.card) return;
  const l = await h.ports.store.list(client, "document", (d) =>
    d.jobNumber === job && d.envelope.status === "in-review"
    && d.envelope.artifact in DOCS);
  if (!l.ok) throw new Error(`card records: ${l.message}`);
  for (const { record, version } of l.records) {
    const envelope = { ...record.envelope, status: "signed-off" as const,
      clientApproval: proofOf(order, pick) };
    const next = MarketingStoredDocument.safeParse({ ...record, envelope });
    if (!next.success) throw new Error(`card close: ${why(next)}`);
    const put = await h.ports.store.replace(client, "document", next.data,
      version);
    if (!put.ok) throw new Error(`card close: ${put.message}`);
  }
}

/** The first faults of a refused record, by field. */
function why(doc: object): string {
  const p = MarketingStoredDocument.safeParse(doc);
  return p.success ? "refused by the store" : p.error.issues.slice(0, 3)
    .map((i) => `${i.path.join(".")}: ${i.message}`).join("; ");
}

async function fileOne(h: ProdHost, client: string, job: string,
  docs: string, name: Name): Promise<void> {
  // the writers' talks stay in the order folder and on the step's record,
  // and one still open holds the record back
  let { talks, ...body } = readJson(path.join(docs,
    `${name}.json`)) as Record<string, unknown>;
  const open = ((talks ?? []) as { id: string; state: string }[])
    .filter((t) => t.state !== "confirmed");
  if (open.length > 0) {
    throw new Error(`card records: ${name}: talk ${open.map((t) => t.id)
      .join(", ")} is not confirmed`);
  }
  if (name === "card-preview") {
    body = await withPictures(h, client, docs, body);
  }
  const read = await versionRead(h, client, job, DOCS[name].from);
  const doc = { client, jobNumber: job,
    envelope: envelope(name, client, h.time.iso().slice(0, 10), read),
    body };
  const env = { store: h.ports.store, now: h.time.iso } as never;
  const r = await marketingSaveVersion(env,
    { kind: "agent", id: DOCS[name].author }, doc);
  const team = { records: pgRecords(h.db, h.time.iso) } as never;
  const row = `${client}/card-record/${job}/${name}`;
  if (!r.ok) {
    const refused = `card records: ${name}: ${r.message}: ${why(doc)}`;
    await fileMatter(team, row, { client, kind: "card-record-refused",
      seat: "operations-manager", at: h.time.iso(), reasons: [refused] });
    throw new Error(refused);
  }
  await clearMatter(team, row);
}

/** Files what the order has finished and the store lacks. */
export async function fileCardDocs(h: ProdHost, client: string,
  job: string, orderFile: string): Promise<void> {
  const docs = path.join(path.dirname(orderFile), "docs");
  for (const name of await missing(h, client, job, orderFile)) {
    await fileOne(h, client, job, docs, name);
  }
  await closePicked(h, client, job, orderFile);
}
