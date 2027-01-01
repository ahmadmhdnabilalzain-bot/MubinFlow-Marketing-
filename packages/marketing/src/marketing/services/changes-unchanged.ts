// A maker answers that the client's words are not about its part: the
// version on file stands again and nothing is bought. Where both parts
// answer so, the round is given back and a person is told.
import { marketingChangeWork, marketingMine } from "./piece-work";
import type { MarketingClientChange } from "@payroll/contract";
import {
  marketingClientQuote, marketingClientRow, marketingOneLine,
  MARKETING_ROW_ROOM,
} from "./consent-row";
import {
  marketingRefuse, type MarketingStore, type MarketingStoreOps,
} from "../ports";

type Of = { client: string; artifact: string; version: number;
  key?: string | undefined; reason: string; at: string };

async function sentBack(tx: MarketingStoreOps, a: Of) {
  const l = await tx.list(a.client, "client-change", (c) =>
    c.about.type === "piece" && !!c.about.returned?.some((r) =>
      r.artifact === a.artifact && r.version === a.version
      && r.key === a.key));
  return l.ok ? { ok: true as const, change: l.records.at(-1)?.record }
    : l;
}

/** One row with what each maker said; the client is asked again. */
async function toldBoth(tx: MarketingStoreOps, c: MarketingClientChange,
  unchanged: readonly { artifact: string; reason: string }[], at: string) {
  const why = unchanged.map((u) =>
    `${u.artifact}: ${marketingOneLine(u.reason).trim()}`).join("; ");
  // a row's line is short; what it has no room for is whole on the row
  const short = "Both parts of a post stay as they were. The client is "
    + "asked again.";
  const whole = `${short} ${why}. ${marketingClientQuote(c.wordsData)}`;
  const fits = whole.length <= MARKETING_ROW_ROOM;
  const told = await marketingClientRow(tx as MarketingStore, c.client,
    `unchanged ${c.id}`, fits ? whole
      : `${short} The makers' reasons are whole on the post's answer and, `
        + "with their words, below.", at,
    { words: fits ? c.wordsData : `${why}\n${c.wordsData}`, at });
  if (!told) throw new Error("the account manager could not be told");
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
  await toldBoth(tx, c, unchanged, a.at);
}

/** Restores the version the client sent back with the post, as the
 * maker asked; a refusal where no post sent it back. */
export async function marketingUnchanged(tx: MarketingStoreOps, a: Of) {
  const sent = await sentBack(tx, a);
  if (!sent.ok) return marketingRefuse("store-failed", sent.message);
  const change = sent.change;
  const returned = change?.about.type === "piece"
    ? change.about.returned : undefined;
  const part = returned?.find((r) =>
    r.artifact === a.artifact && r.version === a.version);
  const docs = await tx.list(a.client, "document", (d) =>
    d.envelope.artifact === a.artifact && d.envelope.version === a.version
    && d.key === a.key);
  if (!docs.ok) return marketingRefuse("store-failed", docs.message);
  const back = docs.records.filter((d) =>
    d.record.envelope.status === "changes-requested");
  const mine = change ? await marketingMine(tx, a.client, a.key,
    back.map((d) => d.record), await marketingChangeWork(tx, change)) : [];
  const doc = back.find((d) => d.record === mine[0]);
  if (!change || !part || !returned || !doc) {
    return marketingRefuse("unanswered-points", "`unchanged` answers only "
      + "a part of a post the client sent back");
  }
  const envelope = { ...doc.record.envelope, status: "signed-off" as const,
    ...(part.signOff ? { signOff: part.signOff } : {}), ...part.stood };
  const w = await tx.replace(a.client, "document",
    { ...doc.record, envelope }, doc.version);
  if (!w.ok) return marketingRefuse("store-failed", w.message);
  await answered(tx, change, returned.length, a);
  return { ok: true as const, envelope };
}
