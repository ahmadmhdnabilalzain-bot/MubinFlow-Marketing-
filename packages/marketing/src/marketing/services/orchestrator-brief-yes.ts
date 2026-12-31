// The client's one yes to the whole brief (LEDGER 5dq): it is given in
// the chat and held on the order. Once the brief it was given for is
// signed off, the walk puts that yes on the document as its approval:
// the brief's only one, with no release after it, and the Store's rule
// finds the yes it asks of every later document. One yes covers one
// brief: a brief written anew asks the client again. A read that fails
// is thrown, never taken for "no yes"; a refused approval files a row.
import type { MarketingSignupOrder } from "@payroll/contract";
import type { MarketingView } from "./orchestrator-facts";
import { marketingApproveDocument } from "./queue-document";
import { marketingTx } from "./queue-seat";
import { marketingRowsOver, marketingStandingRow } from "./standing-row";
import type { MarketingActPorts } from "./queue-types";

type Ports = Pick<MarketingActPorts, "store" | "visualEvidence" | "clock">;

type Read = { ok: boolean; code?: string; message?: string };

/** The record, undefined where there is none; a failed read is thrown. */
function read<T extends Read>(r: T, what: string):
  Extract<T, { ok: true }> | undefined {
  if (r.ok) return r as Extract<T, { ok: true }>;
  if (r.code === "not-found") return undefined;
  throw new Error(`the yes to the brief: ${what} cannot be read: ${
    r.message}`);
}

/** The yes on the brief's order, with that order: the order of its job,
 * or, for a brief with no job, one of the client's own orders. */
async function orderYes(p: Pick<Ports, "store">, client: string, job?: string) {
  const given = (o?: MarketingSignupOrder) =>
    o?.briefYes && { ...o.briefYes, order: o.id };
  if (job === undefined) {
    const all = read(await p.store.list(client, "signup-order",
      (o) => o.briefYes !== undefined), "the orders");
    return given(all?.records[0]?.record);
  }
  const got = read(await p.store.get(client, "job", job), "the job");
  const id = got?.record.order;
  if (id === undefined) return undefined;
  return given(read(await p.store.get(client, "signup-order", id),
    "the order")?.record);
}

/** The client's briefs, or those of one version and job. */
async function briefsOf(p: Pick<Ports, "store">, client: string,
  version?: number, job?: string) {
  return read(await p.store.list(client, "document", (d) =>
    d.envelope.artifact === "client-brief"
    && (version === undefined || d.envelope.version === version)
    && (job === undefined || d.jobNumber === job)), "the brief")
    ?.records ?? [];
}

/** What a client's own approval of a brief keeps as its proof: their
 * words, and with them the order's yes, which the Store asks for. */
export async function marketingBriefProof(p: Pick<Ports, "store">,
  client: string, version: number, said: string): Promise<string> {
  const d = (await briefsOf(p, client, version))[0];
  if (!d) return said;
  const yes = await orderYes(p, client, d.record.jobNumber);
  return yes ? `${said}; yes to the brief ${yes.hash}`.slice(-300) : said;
}

type Brief = Awaited<ReturnType<typeof briefsOf>>[number]["record"];
type Yes = NonNullable<Awaited<ReturnType<typeof orderYes>>>;

/** Approves the brief in the name of who said yes; true where the file
 * then holds the approval. A refusal files one row with its reason. */
async function approve(p: Ports, v: MarketingView, d: Brief, yes: Yes) {
  const e = d.envelope;
  const terms = read(await p.store.list(v.client, "terms",
    (t) => t.by.userId === yes.by), "the terms");
  const name = terms?.records[0]?.record.by.name ?? yes.by;
  const r = await marketingTx(p.store, v.client, (s) =>
    marketingApproveDocument(s, { client: v.client,
      artifact: "client-brief", version: e.version, period: d.period,
      key: d.key, today: v.today, visualEvidence: p.visualEvidence,
      signer: { userId: yes.by, name, role: "client-owner" as const },
      proof: `yes to the brief ${yes.hash}` }));
  const subject = `brief-yes ${d.jobNumber ?? v.client} v${e.version}`;
  if (!r.ok) {
    const now = await p.clock.now();
    if (!now.ok) throw new Error("the yes to the brief: no clock");
    const filed = await marketingStandingRow(p.store, v.client, { subject,
      what: "The client said yes to the brief and it is not approved",
      head: "The yes on the brief is refused:", why: r.message,
      order: yes.order }, now.instant);
    if (filed === "failed") {
      throw new Error(`the yes to the brief: no row filed: ${r.message}`);
    }
    return false;
  }
  await marketingRowsOver(p.store, v.client, subject,
    "the brief is approved", p.clock);
  // an answer of ok alone proves nothing: count a brief that changed,
  // or the walk would come back to it for ever
  return (await briefsOf(p, v.client, e.version, d.jobNumber))[0]
    ?.record.envelope.clientApproval !== undefined;
}

/** How many briefs were given the client's yes. */
export async function marketingBriefYesGiven(p: Ports,
  v: MarketingView): Promise<number> {
  const briefs = await briefsOf(p, v.client);
  let given = 0;
  for (const { record: d } of briefs) {
    const e = d.envelope;
    if (e.status !== "signed-off" || e.clientApproval) continue;
    const yes = await orderYes(p, v.client, d.jobNumber);
    // one yes approves one version of its own order's brief: the same
    // answers on a second order carry the same hash, and their own yes
    if (!yes || briefs.some(({ record: x }) => x.jobNumber === d.jobNumber
      && x.envelope.clientApproval?.proof.includes(yes.hash))) continue;
    if (await approve(p, v, d, yes)) given += 1;
  }
  return given;
}
