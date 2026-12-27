// The account manager settles a held maker's row: what was on file stands
// again, and the client is asked again. Never silent.
import {
  marketingClientWordIn, type MarketingClientChange,
} from "@payroll/contract";
import { marketingUnchanged } from "./changes-unchanged";
import { marketingKeyedId } from "./common";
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

/** Why the client cannot be shown these words as the reason. */
export function marketingReasonUnfit(words: string): string | undefined {
  if (!words.trim()) {
    return "settled needs your reason: the client reads it; nothing was "
      + "recorded";
  }
  const named = marketingClientWordIn(words);
  return named === null ? undefined : `the client reads your reason, and `
    + `"${named}" is a word of ours: say it without; nothing was recorded`;
}

/** A post no maker took is asked of the client again, as it was. */
export async function marketingPostGivenBack(tx: MarketingStoreOps,
  client: string, subject: string,
  why: { reason: string; at: string }): Promise<boolean> {
  const change = await tx.get(client, "client-change",
    subject.slice("sent back ".length));
  if (!change.ok || change.record.about.type !== "piece") return false;
  const { post, action } = change.record.about;
  const p = await tx.get(client, "post", post);
  if (!p.ok) return false;
  if (p.record.state !== "changes-requested") return true;
  const a = await tx.get(client, "action", action);
  if (!a.ok) return false;
  const w = await tx.replace(client, "post",
    { ...p.record, state: "ready" }, p.version);
  const { answerData: _a, ...old } = a.record;
  const again = await tx.create(client, "action", { ...old,
    id: marketingKeyedId("action", client, action, "again"),
    idempotencyKey: `mk-again-${change.record.id}`, state: "held",
    allowedBy: { by: "awaiting", person: "client" }, attempts: 0 });
  return w.ok && again.ok
    && await reasonKept(tx, client, change.record.id, why);
}

/** The reason goes where the client's page reads it. */
async function reasonKept(tx: MarketingStoreOps, client: string,
  id: string, asItWas: { reason: string; at: string }) {
  const had = await tx.get(client, "post-answer", id);
  const w = had.ok ? await tx.replace(client, "post-answer",
    { ...had.record, givenBack: true, asItWas }, had.version)
    : await tx.create(client, "post-answer",
      { client, id, unchanged: [], givenBack: true, asItWas });
  return w.ok;
}

/** False where nothing could be given back. */
export async function marketingSentBackSettled(tx: MarketingStoreOps,
  client: string, subject: string, at: string): Promise<boolean> {
  const [, id, artifact] = subject.split(" ");
  const change = await tx.get(client, "client-change", id!);
  if (!change.ok) return false;
  const about = change.record.about;
  if (about.type === "document") return document(tx, change.record);
  const part = about.returned?.find((r) => r.artifact === artifact);
  if (!part) return false;
  const r = await marketingUnchanged(tx, { client, artifact: part.artifact,
    version: part.version, key: part.key, reason: WHY, at });
  return r.ok;
}
