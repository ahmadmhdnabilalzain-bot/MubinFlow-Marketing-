// A maker answers that the client's words are not about its part: the
// version on file stands again and nothing is bought. Where both parts
// answer so, the round is given back and a person is told.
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
  return l.ok ? l.records.at(-1)?.record : undefined;
}

/** One row with what each maker said; the client is asked again. */
async function toldBoth(tx: MarketingStoreOps, c: MarketingClientChange,
  unchanged: readonly { artifact: string; reason: string }[], at: string) {
  const said = unchanged.map((u) =>
    `${u.artifact}: ${marketingOneLine(u.reason).trim()}`).join("; ");
  const later = " Their words are on the client's change.";
  const say = (why: string) =>
    `Both makers say their part stays (${why}). The client is asked again.`;
  // whole, or the row says where they stand: never a part of one
  const head = (say(said) + later).length <= MARKETING_ROW_ROOM ? say(said)
    : say("each reason is on the post's answer");
  const whole = `${head} ${marketingClientQuote(c.wordsData)}`;
  const told = await marketingClientRow(tx as MarketingStore, c.client,
    `unchanged ${c.id}`, whole.length <= MARKETING_ROW_ROOM ? whole
      : `${head}${later}`, at);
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
