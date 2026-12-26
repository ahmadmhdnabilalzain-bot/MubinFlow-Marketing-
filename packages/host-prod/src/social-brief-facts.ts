/** What the writer of a social post may build an idea from: the
 * audience, their pain, what is offered and what proof is filed, each
 * with the place it was filed. Nothing is invented: a field the signed
 * brief does not know is left out. */
export type Fact = { say: string; source: string };
export type BriefFacts = { audience?: Fact[]; pain?: Fact[];
  offers?: Fact[]; proof?: Fact[] };

export type FactsBody = {
  snapshot?: { serviceLines?: string[] };
  customers?: { idealCustomerWho?: unknown; idealCustomerWhere?: unknown;
    idealCustomerTrigger?: unknown; idealCustomerObjection?: unknown };
  offerAndSalesProcess?: { competitivePosition?: unknown };
  brandAndAssets?: { reputation?: unknown } };

/** A filed line without the numbers of our own amendments. Nothing is
 * dropped or cut for its words: the client's lines reach the seats. */
export const plain = (s: string) => s
  .replace(/\s*\((Amendments?|Vision)[^)]*\)/g, "")
  .replace(/^Amendment \d+:\s*/i, "").trim();

const UNKNOWN = /^\s*(not (known|stated)|unknown|none\b|n\/a)/i;
const STATED = /stated reasons to choose:\s*/i;

/** A filed sentence, without the amendment numbers of our files. */
function said(v: unknown): string | undefined {
  if (typeof v !== "string") return undefined;
  const after = v.split(STATED)[1] ?? v.replace(/^stated:\s*/i, "");
  const s = plain(after);
  return s && !UNKNOWN.test(s) ? s : undefined;
}

const facts = (rows: [unknown, string][]) => rows.flatMap(([v, f]) => {
  const say = said(v);
  return say ? [{ say, source: `client brief: ${f}` }] : [];
});

export function briefFacts(b: FactsBody): BriefFacts {
  const c = b.customers ?? {};
  const out: BriefFacts = {
    audience: facts([
      [c.idealCustomerWho, "customers.idealCustomerWho"],
      [c.idealCustomerWhere, "customers.idealCustomerWhere"]]),
    pain: facts([
      [c.idealCustomerTrigger, "customers.idealCustomerTrigger"],
      [b.offerAndSalesProcess?.competitivePosition,
        "offerAndSalesProcess.competitivePosition"],
      [c.idealCustomerObjection, "customers.idealCustomerObjection"]]),
    offers: facts((b.snapshot?.serviceLines ?? []).map((s) =>
      [s, "snapshot.serviceLines"])),
    proof: facts([[b.brandAndAssets?.reputation,
      "brandAndAssets.reputation"]]),
  };
  return Object.fromEntries(Object.entries(out)
    .filter(([, v]) => v.length)) as BriefFacts;
}
