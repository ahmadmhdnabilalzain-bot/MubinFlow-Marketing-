// The assumed path (PS1): when the client's own answer replaces an
// assumed fact of the brief, every document built on that fact is made
// again. The engine judges which (`marketingAssumptionReopens`); this
// reads the brief as last seen and as it stands, asks, keeps what was
// asked, and lets the walk that follows make the documents again. It
// runs before each walk, so a brief changed by any path is caught.
import { marketingAssumptionReopens } from "@payroll/engine/marketing";
import type { MarketingArtifactId } from "@payroll/contract";
import type { MarketingPorts } from "@payroll/marketing/marketing";
import type { SqlRunner } from "@payroll/marketing-host-pg";
import { pgKeyValue } from "./kv";

export type Reopen = { artifact: string; fields: string[] };
type H = { ports: Pick<MarketingPorts, "store">; db: SqlRunner;
  time: { iso: () => string } };

/** The documents the client has, newest version of each. */
async function newest(h: H, client: string) {
  const l = await h.ports.store.list(client, "document");
  const by = new Map<string, { version: number; body: unknown }>();
  if (!l.ok) return by;
  for (const { record: d } of l.records) {
    const had = by.get(d.envelope.artifact);
    if (!had || d.envelope.version > had.version) {
      by.set(d.envelope.artifact, { version: d.envelope.version,
        body: d.body });
    }
  }
  return by;
}

/** What the client's latest brief reopens since the last look. The
 * first look only records the brief. */
export async function assumptionReopens(h: H, client: string):
Promise<Reopen[]> {
  const docs = await newest(h, client);
  const brief = docs.get("client-brief");
  if (!brief) return [];
  const seen = pgKeyValue(h.db, "brief-seen", h.time.iso);
  const was = await seen.get(client);
  if (was === undefined) {
    await seen.put(client, JSON.stringify(brief)); return [];
  }
  const before = JSON.parse(was) as { version: number; body: unknown };
  if (before.version === brief.version) return [];
  const ids = [...docs.keys()].filter((a) => a !== "client-brief") as
    MarketingArtifactId[];
  const out = marketingAssumptionReopens(before.body, brief.body, ids);
  await seen.put(client, JSON.stringify(brief));
  const log = pgKeyValue(h.db, "assumed-reopens", h.time.iso);
  for (const r of out) {
    await log.put(`${client}:${r.artifact}:v${brief.version}`,
      JSON.stringify({ fields: r.fields, at: h.time.iso() }));
  }
  return out;
}
