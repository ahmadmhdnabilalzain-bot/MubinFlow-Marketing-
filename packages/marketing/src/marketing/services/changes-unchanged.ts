// A maker answers that the client's words are not about its part: the
// version on file stands again and nothing is bought. Where both parts
// answer so, the round is given back and a person is told.
import type { MarketingClientChange } from "@payroll/contract";
import { marketingSentBackRow } from "./sent-back";
import { marketingRefuse, type MarketingStoreOps } from "../ports";

type Of = { client: string; artifact: string; version: number;
  key?: string | undefined; reason: string; at: string };

async function sentBack(tx: MarketingStoreOps, a: Of) {
  const l = await tx.list(a.client, "client-change", (c) =>
    c.about.type === "piece" && !!c.about.returned?.some((r) =>
      r.artifact === a.artifact && r.version === a.version
      && r.key === a.key));
  return l.ok ? l.records.at(-1)?.record : undefined;
}

/** Keeps this part's answer; once every part has said so, a person is
 * told and the round no longer counts. */
async function answered(tx: MarketingStoreOps, c: MarketingClientChange,
  parts: number, a: Of) {
  const had = await tx.get(c.client, "post-answer", c.id);
  const unchanged = [...had.ok ? had.record.unchanged : [],
    { artifact: a.artifact as never, reason: a.reason }];
  const givenBack = unchanged.length >= parts;
  const record = { client: c.client, id: c.id, unchanged, givenBack };
  const w = had.ok
    ? await tx.replace(c.client, "post-answer", record, had.version)
    : await tx.create(c.client, "post-answer", record);
  if (!w.ok) throw new Error(w.message);
  if (!givenBack) return;
  const why = unchanged.map((u) => `${u.artifact}: ${u.reason}`).join("; ");
  await marketingSentBackRow(tx, c.client, `sent back ${c.id}`,
    "Both makers say the client's words do not change their part."
    + (why.length <= 120 ? ` ${why}.` : ""), c.wordsData, a.at);
}

/** Restores the version the client sent back with the post, as the
 * maker asked; a refusal where no post sent it back. */
export async function marketingUnchanged(tx: MarketingStoreOps, a: Of) {
  const change = await sentBack(tx, a);
  const returned = change?.about.type === "piece"
    ? change.about.returned : undefined;
  const part = returned?.find((r) =>
    r.artifact === a.artifact && r.version === a.version);
  const docs = await tx.list(a.client, "document", (d) =>
    d.envelope.artifact === a.artifact && d.envelope.version === a.version
    && d.key === a.key);
  const doc = docs.ok ? docs.records[0] : undefined;
  if (!change || !part || !returned || !doc
    || doc.record.envelope.status !== "changes-requested") {
    return marketingRefuse("unanswered-points", "`unchanged` answers only "
      + "a part of a post the client sent back");
  }
  const envelope = { ...doc.record.envelope, status: "signed-off" as const,
    ...(part.signOff ? { signOff: part.signOff } : {}) };
  const w = await tx.replace(a.client, "document",
    { ...doc.record, envelope }, doc.version);
  if (!w.ok) return marketingRefuse("store-failed", w.message);
  await answered(tx, change, returned.length, a);
  return { ok: true as const, envelope };
}
