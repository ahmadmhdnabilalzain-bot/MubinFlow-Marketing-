// The account manager settles a held maker's row: what was on file stands
// again, and the client is asked again. Never silent.
import { marketingChangeWork, marketingMine } from "./piece-work";
import type { MarketingClientChange } from "@payroll/contract";
import { marketingUnchanged } from "./changes-unchanged";
import { marketingStandsKept, type MarketingGiven } from "./given-back";
import type { MarketingStoreOps } from "../ports";

const WHY = "held: the account manager settled it";

async function document(tx: MarketingStoreOps, c: MarketingClientChange) {
  const of = c.about;
  if (of.type !== "document" || !of.was) return false;
  const l = await tx.list(c.client, "document", (d) =>
    d.envelope.artifact === of.artifact && d.envelope.version === of.version
    && d.key === of.key && (!of.period || d.period === of.period)
    && d.envelope.status === "changes-requested");
  if (!l.ok) return false;
  const mine = await marketingMine(tx, c.client, of.key,
    l.records.map((r) => r.record), await marketingChangeWork(tx, c,
      of.period));
  const held = l.records.find((r) => r.record === mine[0]);
  if (!held) return false;
  const { record, version } = held;
  const envelope = { ...record.envelope, ...of.was };
  const w = await tx.replace(c.client, "document",
    { ...record, envelope }, version);
  return w.ok;
}

/** False where nothing could be given back. */
export async function marketingSentBackSettled(tx: MarketingStoreOps,
  client: string, subject: string, why: MarketingGiven):
  Promise<boolean> {
  const [, id, artifact] = subject.split(" ");
  const change = await tx.get(client, "client-change", id!);
  if (!change.ok) return false;
  const about = change.record.about;
  if (about.type === "document") return document(tx, change.record);
  const part = about.returned?.find((r) => r.artifact === artifact);
  if (!part) return false;
  const r = await marketingUnchanged(tx, { client, artifact: part.artifact,
    version: part.version, key: part.key, reason: WHY, at: why.at });
  // the client reads that their change was not made
  return r.ok && await marketingStandsKept(tx, client, id!, why, false);
}
