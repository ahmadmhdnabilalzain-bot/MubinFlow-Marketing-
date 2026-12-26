// What a talk holds that no door files a row for (releases, delivery
// messages, worker notes, charges): read at each clock step, one row to
// the Account Manager while it is held, closed once it is not.
import type { MarketingStep } from "@payroll/engine/marketing";
import {
  marketingAboutDelivery, marketingAboutDocument, marketingAboutNote,
  MARKETING_LIVE_CHAT, marketingTalkShut,
} from "@payroll/marketing/marketing";
import type { ServiceRecords } from "./records";
import { talkHoldRow } from "./talk-holds";
import type { ServicePorts } from "./types";

/** Id of each held thing of one kind, and why. */
export type TalkHeld = Map<string, string>;

/** Opens a row for each held thing; closes those no longer held. */
async function syncRows(records: ServiceRecords, client: string,
  kind: string, held: TalkHeld, now: string): Promise<void> {
  const prefix = `${client}/talk-holds/${kind}/`;
  for (const [id, why] of held) {
    await talkHoldRow(records, client, `${kind}/${id}`, why, now);
  }
  for (const { key } of await records.list("senior-queue", prefix)) {
    const id = key.slice(prefix.length);
    if (!held.has(id)) {
      await talkHoldRow(records, client, `${kind}/${id}`, null, now);
    }
  }
}

/** Documents due for release, by a seat, an expert, a tool or a yes the
 * client gave. */
async function releases(ports: ServicePorts, client: string,
  steps: readonly MarketingStep[], held: TalkHeld): Promise<TalkHeld> {
  const due = new Set(steps.filter((s) => s.kind === "release")
    .map((s) => `${s.artifact}/${s.version}/${s.key ?? "-"}`));
  const l = await ports.store.list(client, "document");
  if (!l.ok) return held;
  for (const { record: d } of l.records) {
    const id = `${d.envelope.artifact}/${d.envelope.version}/${
      d.key ?? "-"}`;
    if (!due.has(id) && d.releaseAsked === undefined) continue;
    const why = await marketingTalkShut(ports.store, client,
      marketingAboutDocument(d));
    if (why) held.set(id, why);
  }
  return held;
}

async function deliveries(ports: ServicePorts, client: string):
  Promise<TalkHeld> {
  const held: TalkHeld = new Map();
  const l = await ports.store.list(client, "client-message");
  if (!l.ok) return held;
  const have = new Set(l.records.map((r) => r.record.id));
  for (const { record: m } of l.records) {
    if (m.direction !== "out" || m.state !== "queued"
      || MARKETING_LIVE_CHAT.includes(m.reason)
      || have.has(`${m.id}/sent`)) continue;
    const why = await marketingTalkShut(ports.store, client,
      marketingAboutDelivery(m.jobNumber ? { jobs: [m.jobNumber] }
        : "order-unknown"));
    if (why) held.set(m.id, why);
  }
  return held;
}

async function notes(ports: ServicePorts, records: ServiceRecords,
  client: string): Promise<TalkHeld> {
  const held: TalkHeld = new Map();
  const all = await records.list<{ client: string; key: string;
    kind?: string }>("client-message", `${client}/`);
  for (const { key, value: m } of all) {
    const about = await marketingAboutNote(ports.store, client, m);
    if (!about || await records.get("client-message-handed", key)
      || await records.get("client-message-sent", key)) continue;
    const why = await marketingTalkShut(ports.store, client, about);
    if (why) held.set(key.slice(client.length + 1), why);
  }
  return held;
}

async function charges(ports: ServicePorts, client: string):
  Promise<TalkHeld> {
  const held: TalkHeld = new Map();
  const l = await ports.store.list(client, "held-payment",
    (h) => h.done === undefined);
  if (!l.ok) return held;
  for (const { record: h } of l.records) {
    const why = await marketingTalkShut(ports.store, client, {
      order: { periods: [h.period] }, piece: null,
      governedBy: h.plan?.documents.map((d) => d.artifact) });
    if (why) held.set(h.id, why);
  }
  return held;
}

/** Money taken for a plan that has changed since: the Account
 * Manager's to settle, filed once and closed by them. */
async function owed(ports: ServicePorts, records: ServiceRecords,
  client: string, now: string): Promise<void> {
  const l = await ports.store.list(client, "held-payment",
    (h) => h.done === "paid-changed");
  if (!l.ok) return;
  for (const { record: h } of l.records) {
    const key = `${client}/talk-holds/money/${h.id}`;
    if (await records.get("senior-queue", key)) continue;
    await talkHoldRow(records, client, `money/${h.id}`, "the money was "
      + "taken for a plan that has changed since: settle it with the "
      + "client", now);
  }
}

/** One client's rows. `failed`: releases refused at this step. */
export async function talkHeldRows(ports: ServicePorts,
  records: ServiceRecords, client: string,
  steps: readonly MarketingStep[], failed: TalkHeld, now: string):
  Promise<void> {
  await syncRows(records, client, "release",
    await releases(ports, client, steps, failed), now);
  await syncRows(records, client, "message",
    await deliveries(ports, client), now);
  await syncRows(records, client, "note",
    await notes(ports, records, client), now);
  await syncRows(records, client, "charge",
    await charges(ports, client), now);
  await owed(ports, records, client, now);
}
