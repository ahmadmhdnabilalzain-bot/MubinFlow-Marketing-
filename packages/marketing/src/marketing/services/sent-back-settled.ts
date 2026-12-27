// The account manager settles a held maker's row: what was on file stands
// again, and the client is asked again. Never silent.
import type { MarketingClientChange } from "@payroll/contract";
import { marketingUnchanged } from "./changes-unchanged";
import { marketingOneLine } from "./consent-row";
import type { MarketingStoreOps } from "../ports";

const WHY = "held: the account manager settled it";

async function document(tx: MarketingStoreOps, c: MarketingClientChange) {
  const of = c.about;
  if (of.type !== "document" || !of.was) return false;
  const l = await tx.list(c.client, "document", (d) =>
    d.envelope.artifact === of.artifact && d.envelope.version === of.version
    && d.key === of.key && (!of.period || d.period === of.period)
    && d.envelope.status === "changes-requested");
  if (!l.ok || !l.records[0]) return false;
  const { record, version } = l.records[0];
  const envelope = { ...record.envelope, ...of.was };
  const w = await tx.replace(c.client, "document",
    { ...record, envelope }, version);
  return w.ok;
}

/** False where nothing could be given back. */
export async function marketingSentBackSettled(tx: MarketingStoreOps,
  client: string, subject: string, at: string, reason = ""):
  Promise<boolean> {
  const [, id, artifact] = subject.split(" ");
  const change = await tx.get(client, "client-change", id!);
  if (!change.ok) return false;
  const about = change.record.about;
  if (about.type === "document") return document(tx, change.record);
  const part = about.returned?.find((r) => r.artifact === artifact);
  if (!part) return false;
  const r = await marketingUnchanged(tx, { client, artifact: part.artifact,
    version: part.version, key: part.key, at,
    reason: marketingOneLine(reason).trim() || WHY });
  return r.ok;
}
