// Files the card path's two records as job documents once their step is
// signed on the order (LEDGER 4yg, 4lc), with the pictures in the
// client's file store. Safe to call again at any time: a record that is
// already filed is left, so a restart between a step and its filing
// loses nothing and files nothing twice.
import fs from "node:fs";
import path from "node:path";
import { MARKETING_ARTIFACTS, MarketingStoredDocument }
  from "@payroll/contract";
import { marketingSaveVersion } from "@payroll/marketing/marketing";
import type { ProdHost } from "./build";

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

function envelope(name: Name, client: string, date: string) {
  const d = DOCS[name];
  return { artifact: name, client, version: 1, date, author: d.author,
    status: "in-review", builtFrom: [{ artifact: d.from, version: 1 }],
    reviews: [], openItems: [],
    handOff: d.to.map((to) => ({ to, next: "takes the record on" })) };
}

/** Cards are settled by the client's own pick (LEDGER 4yg): the pick
 * itself files each record's sign-off under the catalogue's signer. */
async function signPicked(h: ProdHost, client: string, job: string) {
  const l = await h.ports.store.list(client, "document", (d) =>
    d.jobNumber === job && d.envelope.status === "in-review"
    && d.envelope.artifact in DOCS);
  if (!l.ok) throw new Error(`card records: ${l.message}`);
  for (const { record, version } of l.records) {
    const signer = MARKETING_ARTIFACTS.find((a) =>
      a.id === record.envelope.artifact)!.signOff!;
    const envelope = { ...record.envelope, status: "signed-off" as const,
      signOff: { by: signer, date: h.time.iso().slice(0, 10) } };
    const put = await h.ports.store.replace(client, "document",
      { ...record, envelope }, version);
    if (!put.ok) throw new Error(`card sign-off: ${put.message}`);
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
  let body = readJson(path.join(docs, `${name}.json`));
  if (name === "card-preview") {
    body = await withPictures(h, client, docs, body);
  }
  const doc = { client, jobNumber: job,
    envelope: envelope(name, client, h.time.iso().slice(0, 10)), body };
  const env = { store: h.ports.store, now: h.time.iso } as never;
  const r = await marketingSaveVersion(env,
    { kind: "agent", id: DOCS[name].author }, doc);
  if (!r.ok) {
    throw new Error(`card records: ${name}: ${r.message}: ${why(doc)}`);
  }
}

/** Files what the order has finished and the store lacks. */
export async function fileCardDocs(h: ProdHost, client: string,
  job: string, orderFile: string): Promise<void> {
  const docs = path.join(path.dirname(orderFile), "docs");
  for (const name of await missing(h, client, job, orderFile)) {
    await fileOne(h, client, job, docs, name);
  }
  const pick = readJson(orderFile)["ownerPick"] as
    { card?: string } | undefined;
  if (pick?.card) await signPicked(h, client, job);
}
