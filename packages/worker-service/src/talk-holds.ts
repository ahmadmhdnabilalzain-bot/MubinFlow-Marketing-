// What a talk holds back (owner, 25 December): one row to the Account
// Manager for each piece, and at each clock step a release the client
// already asked for goes by itself once the talk is confirmed. The doors
// ask; this never decides (no limit ends a talk, 5ds).
import {
  marketingScreenOf, type MarketingStep,
} from "@payroll/engine/marketing";
import { marketingReleaseDocument }
  from "@payroll/marketing/marketing";
import { askedRows } from "./asked-rows";
import type { ServiceRecords } from "./records";
import { talkHeldRows, type TalkHeld } from "./talk-held-rows";
import type { ServiceHost, ServicePorts } from "./types";
import { unapprovedRows } from "./unapproved-rows";

type Row = { status: string };

/** The piece's one row: opened once, closed once it is no longer held. */
export async function talkHoldRow(records: ServiceRecords, client: string,
  piece: string, why: string | null, now: string): Promise<void> {
  const key = `${client}/talk-holds/${piece}`;
  const was = await records.get<Row>("senior-queue", key);
  if ((was?.status === "open") === (why !== null)) return;
  await records.put("senior-queue", key, { client, order: "-", piece,
    seat: "account-manager", kind: "talk-holds-piece",
    status: why === null ? "closed" : "open", at: now,
    reasons: [why ?? "it is no longer held"],
    by: { kind: "system", id: "talk-holds" } });
}

/** Releases what the client asked for and a talk held; `failed` holds
 * the refusals that are no talk's. */
async function releaseKept(ports: ServicePorts, client: string,
  today: string, failed: TalkHeld): Promise<string[]> {
  const l = await ports.store.list(client, "document",
    (d) => d.releaseAsked !== undefined);
  if (!l.ok) return [];
  const gone: string[] = [];
  for (const { record: d } of l.records) {
    const { artifact, version } = d.envelope;
    const asked = d.releaseAsked!;
    const piece = `${artifact}/${version}/${d.key ?? "-"}`;
    const tx = await ports.store.transaction(client, (t) =>
      marketingReleaseDocument(t, { client, signer: asked.signer, today,
        artifact, version, period: d.period, key: d.key,
        proof: `release asked on ${asked.date}`,
        ...(marketingScreenOf(artifact as never) === "plan"
          ? { via: "plan" as const } : {}) }));
    if (tx.ok && (tx as { status?: string }).status === "released") {
      gone.push(piece);
    } else if (!tx.ok) failed.set(piece, tx.message);
  }
  return gone;
}

/** The posts the worker put back, and the rows of those since gone. */
async function heldActions(ports: ServicePorts, records: ServiceRecords,
  client: string, now: string): Promise<void> {
  const l = await ports.store.list(client, "action");
  if (!l.ok) return;
  for (const { record: a } of l.records) {
    const code = (a.answerData as { code?: unknown } | null)?.code;
    const held = a.state === "stored" && code === "talk-open";
    await talkHoldRow(records, client, a.id,
      held ? "a talk about it is not yet confirmed" : null, now);
  }
}

/** One client's step. */
export async function talkHoldsStep(ports: ServicePorts,
  records: ServiceRecords, client: string, today: string, now: string,
  more: { payHeld?: ServiceHost["payHeld"];
    steps?: readonly MarketingStep[] } = {}): Promise<string[]> {
  const failed: TalkHeld = new Map();
  const gone = await releaseKept(ports, client, today, failed);
  gone.push(...await more.payHeld?.(client) ?? []);
  await heldActions(ports, records, client, now);
  await talkHeldRows(ports, records, client, more.steps ?? [], failed,
    now);
  await askedRows(ports, records, client, now);
  await unapprovedRows(ports, records, client, now);
  return gone;
}
