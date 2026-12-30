// The client's one yes to the whole brief (LEDGER 5dq): it is given in
// the chat and held on the order. Once the brief it was given for is
// signed off, the walk puts that yes on the document, as its approval
// and its release: no second yes and no release is waited for, and the
// Store's rule finds the yes it asks of every later document. One yes
// covers one brief: a brief written anew asks the client again. A brief
// the client has already approved by hand is released the same way.
import { marketingOk } from "../ports";
import type { MarketingView } from "./orchestrator-facts";
import {
  marketingApproveDocument, marketingReleaseDocument,
} from "./queue-document";
import { marketingTx } from "./queue-seat";
import type { MarketingActPorts } from "./queue-types";

type Ports = Pick<MarketingActPorts, "store" | "visualEvidence">;

/** The yes on the brief's order: the order of its job, or, for a brief
 * with no job, one of the client's own orders. */
async function orderYes(p: Pick<Ports, "store">, client: string, job?: string) {
  if (job === undefined) {
    const all = await p.store.list(client, "signup-order",
      (o) => o.briefYes !== undefined);
    return all.ok ? all.records[0]?.record.briefYes : undefined;
  }
  const got = await p.store.get(client, "job", job);
  const id = got.ok ? got.record.order : undefined;
  if (id === undefined) return undefined;
  const order = await p.store.get(client, "signup-order", id);
  return order.ok ? order.record.briefYes : undefined;
}

/** What a client's own approval of a brief keeps as its proof: their
 * words, and with them the order's yes, which the Store asks for. */
export async function marketingBriefProof(p: Pick<Ports, "store">,
  client: string, version: number, said: string): Promise<string> {
  const l = await p.store.list(client, "document", (d) =>
    d.envelope.artifact === "client-brief"
    && d.envelope.version === version);
  if (!l.ok || !l.records[0]) return said;
  const yes = await orderYes(p, client, l.records[0].record.jobNumber);
  return yes ? `${said}; yes to the brief ${yes.hash}`.slice(-300) : said;
}

/** How many briefs were given the client's yes or its release. */
export async function marketingBriefYesGiven(p: Ports,
  v: MarketingView): Promise<number> {
  const briefs = await p.store.list(v.client, "document",
    (d) => d.envelope.artifact === "client-brief");
  if (!briefs.ok) return 0;
  let given = 0;
  for (const { record: d } of briefs.records) {
    const e = d.envelope;
    if (e.status !== "signed-off" || e.release) continue;
    const had = e.clientApproval;
    const yes = had ? undefined
      : await orderYes(p, v.client, d.jobNumber);
    if (!had && (!yes || briefs.records.some((x) =>
      x.record.envelope.clientApproval?.proof.includes(yes.hash)))) {
      continue;
    }
    const terms = await p.store.list(v.client, "terms",
      (t) => t.by.userId === yes?.by);
    const who = had?.name ?? (terms.ok
      ? terms.records[0]?.record.by.name : undefined) ?? yes!.by;
    const r = await marketingTx(p.store, v.client, async (s) => {
      const args = { client: v.client,
        artifact: "client-brief", version: e.version, period: d.period,
        key: d.key, today: v.today, visualEvidence: p.visualEvidence,
        signer: { userId: yes?.by ?? who,
          name: who, role: "client-owner" as const },
        proof: had?.proof ?? `yes to the brief ${yes!.hash}` };
      // the yes is the approval; the release follows from it
      if (!had) {
        const ok = await marketingApproveDocument(s, args);
        if (!ok.ok) return ok;
      }
      const done = await marketingReleaseDocument(s, args);
      return done.ok ? marketingOk({}) : done;
    });
    // an answer of ok may only note that a release was asked: count a
    // brief that changed, or the walk would come back to it for ever
    const after = r.ok
      ? await p.store.list(v.client, "document", (x) =>
        x.envelope.artifact === "client-brief"
        && x.envelope.version === e.version && x.jobNumber === d.jobNumber)
      : undefined;
    const now = after?.ok ? after.records[0]?.record.envelope : undefined;
    if (now && (now.release || (!had && now.clientApproval))) given += 1;
  }
  return given;
}
