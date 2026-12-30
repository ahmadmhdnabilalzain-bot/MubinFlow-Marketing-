// The release queue: what waits for a person, the release of the
// exact action, its withdrawal, batches, the client's approval and
// release of a document, and the client's requests. It holds no rule:
// the engine decides who is asked, and the status machine moves a
// document.
import { marketingBriefProof } from "./orchestrator-brief-yes";
import type { MarketingOperatorSettings } from "@payroll/contract";
import { marketingOk } from "../ports";
import {
  marketingDoor, marketingKeyedId, marketingRefuseInternal,
  marketingSafely,
} from "./common";
import {
  MarketingBatchOpenIn, MarketingBatchReleaseIn, MarketingDocumentIn,
  MarketingQueueIn, MarketingReleaseIn, MarketingRequestIn,
  MarketingWithdrawIn,
} from "./queue-input";
import { marketingBatchOpenStep } from "./queue-batch";
import {
  marketingApproveDocument, marketingChooseDocument,
  marketingReleaseDocument,
} from "./queue-document";
import { marketingQueueList } from "./queue-reading";
import { marketingGateActions, type MarketingGateConfig }
  from "./gate-queue";
import { marketingShowReleased } from "./queue-show";
import { marketingKeepYes, marketingPressStep } from "./gate-kept";
import { marketingAuditSigner, marketingSeat, marketingTx,
} from "./queue-seat";
import {
  marketingActRefuse, marketingPersonKind, type MarketingActAnswer,
  type MarketingActPorts,
} from "./queue-types";
import { marketingWithdrawStep } from "./queue-withdraw";

type Ports = MarketingActPorts;
const BOTH = ["client-owner", "operator"] as const;
const OWNER = ["client-owner"] as const;
const USERS = ["client-owner", "client-member"] as const;

const fail = (m: string) => marketingActRefuse("store-failed", m);

/** Makes the queue. */
export function marketingQueue(
  ports: Ports, settings: () => Promise<MarketingOperatorSettings>,
  gate: MarketingGateConfig = { ports: {} },
) {
  const guard = <R extends { ok: boolean }>(f: (i: unknown) => Promise<R>) =>
    (i: unknown) => marketingSafely(() => f(i), marketingRefuseInternal);
  return {
    /** What waits for the signed-in person, as the client or the operator. */
    list: guard((i) => marketingQueueList(ports, i)),
    /** The exact actions released, each against its hash as shown. */
    release: guard((i) => release(ports, i, gate)),
    /** A release withdrawn by the same kind of person. */
    withdraw: guard((i) => withdraw(ports, i)),
    /** The posts due in a window gathered into one batch. */
    openBatch: guard((i) => openBatch(ports, settings, i)),
    /** A batch released as shown: every action, or none. */
    releaseBatch: guard((i) => releaseBatch(ports, settings, i, gate)),
    /** The client's approval of a signed-off document. */
    approveDocument: guard((i) => document(ports, i, false)),
    /** The client's release of a document. */
    releaseDocument: guard((i) => document(ports, i, true)),
    /** A request made in the app, kept for the orchestrator. */
    request: guard((i) => request(ports, i)),
  };
}

/** The queue. */
export type MarketingQueue = ReturnType<typeof marketingQueue>;

async function release(p: Ports, input: unknown, g: MarketingGateConfig):
  Promise<MarketingActAnswer<{ releases: string[]; already: boolean;
    received?: boolean }>> {
  const d = marketingDoor(MarketingReleaseIn, input);
  if (!d.ok) return d;
  const i = d.value;
  const seat = await marketingSeat(p, i.session, i.client, BOTH);
  if (!seat.ok) return seat;
  const pairs = i.shown.map((x) => ({ action: x.action, hash: x.hash }));
  const gated = await marketingGateActions(p.store, i.client,
    pairs.map((x) => x.action), g, seat.now);
  const press = { signer: seat.signer, screen: "queue" as const, pairs };
  // our check did not run: the yes is kept, not asked for twice
  if (!gated.ok && gated.unrun) {
    return marketingKeepYes(p, i.client, press, seat.now, gated.unrun);
  }
  const tx = await marketingTx(p.store, i.client, (s) =>
    marketingPressStep(s, p, i.client, press, seat.now, gated));
  if (!tx.ok) return tx as never;
  const ids = (tx as unknown as { releases: { id: string }[] }).releases
    .map((r) => r.id);
  const fresh = (tx as unknown as { fresh: string[] }).fresh;
  await marketingShowReleased(p, i.client, ids);
  const a = await marketingAuditSigner(p, i.client, seat.signer, seat.now,
    "release", ids, marketingKeyedId("audit-release", i.client, ...ids));
  return a.ok ? marketingOk({ releases: ids, already: fresh.length === 0 })
    : a;
}

async function withdraw(p: Ports, input: unknown):
  Promise<MarketingActAnswer<{ release: string }>> {
  const d = marketingDoor(MarketingWithdrawIn, input);
  if (!d.ok) return d;
  const i = d.value;
  const seat = await marketingSeat(p, i.session, i.client, BOTH);
  if (!seat.ok) return seat;
  const tx = await marketingTx(p.store, i.client, (s) => marketingWithdrawStep(
    s, { client: i.client, release: i.release, action: i.action,
      kind: marketingPersonKind(seat.signer), now: seat.now }));
  if (!tx.ok) return tx as never;
  const a = await marketingAuditSigner(p, i.client, seat.signer, seat.now,
    "release", [i.release], marketingKeyedId("audit-withdrawn", i.client,
      i.release, "withdrawn"));
  return a.ok ? marketingOk({ release: i.release }) : a;
}

function windowOf(today: string, days: number, from?: string, to?: string) {
  const start = from ?? today;
  const end = to ?? new Date(Date.parse(`${start}T00:00:00Z`)
    + (days - 1) * 86_400_000).toISOString().slice(0, 10);
  return { from: start, to: end };
}

async function openBatch(p: Ports,
  settings: () => Promise<MarketingOperatorSettings>, input: unknown):
  Promise<MarketingActAnswer<{ batch: object }>> {
  const d = marketingDoor(MarketingBatchOpenIn, input);
  if (!d.ok) return d;
  const i = d.value;
  const seat = await marketingSeat(p, i.session, i.client, OWNER);
  const day = await p.clock.localDate();
  if (!seat.ok) return seat;
  if (!day.ok) return marketingActRefuse("no-clock", day.message);
  const w = windowOf(day.date, (await settings()).batchWindowDays,
    i.from, i.to);
  if (w.to < w.from) return marketingActRefuse("bad-input", "dates");
  const max = (await settings()).batchMax;
  const tx = await marketingTx(p.store, i.client, (s) =>
    marketingBatchOpenStep(s, p, { client: i.client, now: seat.now,
      max, ...w }));
  return tx.ok ? marketingOk({ batch: (tx as { batch?: object }).batch! })
    : tx as never;
}

async function releaseBatch(p: Ports,
  settings: () => Promise<MarketingOperatorSettings>, input: unknown,
  g: MarketingGateConfig):
  Promise<MarketingActAnswer<{ releases: string[]; already: boolean;
    received?: boolean }>> {
  const d = marketingDoor(MarketingBatchReleaseIn, input);
  if (!d.ok) return d;
  const i = d.value;
  const seat = await marketingSeat(p, i.session, i.client, OWNER);
  if (!seat.ok) return seat;
  const max = (await settings()).batchMax;
  const gated = await marketingGateActions(p.store, i.client,
    i.shown.map((x) => x.action), g, seat.now);
  const press = { signer: seat.signer, screen: "batch" as const, max,
    batch: i.batch, pairs: i.shown.map((x) => ({ action: x.action,
      hash: x.hash })) };
  if (!gated.ok && gated.unrun) {
    return marketingKeepYes(p, i.client, press, seat.now, gated.unrun);
  }
  const tx = await marketingTx(p.store, i.client, (s) =>
    marketingPressStep(s, p, i.client, press, seat.now, gated));
  if (!tx.ok) return tx as never;
  const ids = (tx as unknown as { releases: string[] }).releases;
  await marketingShowReleased(p, i.client, ids);
  const fresh = (tx as unknown as { fresh: string[] }).fresh;
  const a = await marketingAuditSigner(p, i.client, seat.signer, seat.now,
    "release", ids, marketingKeyedId("audit-batch", i.client, i.batch));
  return a.ok ? marketingOk({ releases: ids, already: fresh.length === 0 })
    : a;
}

async function document(p: Ports, input: unknown, releasing: boolean):
  Promise<MarketingActAnswer<{ status: string }>> {
  const d = marketingDoor(MarketingDocumentIn, input);
  if (!d.ok) return d;
  const i = d.value;
  const seat = await marketingSeat(p, i.session, i.client, OWNER);
  const day = await p.clock.localDate();
  if (!seat.ok) return seat;
  if (!day.ok) return marketingActRefuse("no-clock", day.message);
  const choosing = i.artifact === "agency-recommendation";
  if (choosing !== (i.tier !== undefined)) {
    return marketingActRefuse("bad-input", choosing
      ? "say which tier is chosen, or none"
      : "only the recommendation takes a tier");
  }
  const said = i.proof ?? `signed in as ${seat.signer.userId}`;
  const proof = i.artifact === "client-brief"
    ? await marketingBriefProof(p, i.client, i.version, said) : said;
  const args = { client: i.client, signer: seat.signer, today: day.date,
    artifact: i.artifact, version: i.version, period: i.period,
    key: i.key, tier: i.tier, visualEvidence: p.visualEvidence,
    proof: choosing ? `Tier chosen: ${i.tier}. ${said}` : proof };
  const tx = await marketingTx(p.store, i.client, (s) => choosing
    ? marketingChooseDocument(s, args) : releasing
      ? marketingReleaseDocument(s, args) : marketingApproveDocument(s, args));
  if (!tx.ok) return tx as never;
  const a = await marketingAuditSigner(p, i.client, seat.signer, seat.now,
    "move", [marketingKeyedId("document", i.client, i.artifact,
      String(i.version), i.period ?? "-", i.key ?? "-")],
    marketingKeyedId("audit-document", i.client, i.artifact,
      String(i.version), i.period ?? "-", i.key ?? "-",
      releasing ? "release" : "approve"));
  const note = (tx as { note?: string }).note;
  return a.ok ? marketingOk({ status: (tx as { status?: string }).status!,
    ...(note ? { note } : {}) }) : a;
}

async function request(p: Ports, input: unknown):
  Promise<MarketingActAnswer<{ id: string; duplicate: boolean }>> {
  const d = marketingDoor(MarketingRequestIn, input);
  if (!d.ok) return d;
  const i = d.value;
  const seat = await marketingSeat(p, i.session, i.client, USERS);
  if (!seat.ok) return seat;
  const rec = { id: i.id, client: i.client, by: seat.signer,
    wordsData: i.wordsData, at: seat.now };
  const w = await p.store.create(i.client, "client-request", rec);
  if (w.ok) return marketingOk({ id: i.id, duplicate: false });
  if (w.code !== "exists") return fail(w.message);
  const old = await p.store.get(i.client, "client-request", i.id);
  const same = old.ok && old.record.by.userId === seat.signer.userId
    && old.record.wordsData === i.wordsData;
  return same ? marketingOk({ id: i.id, duplicate: true })
    : marketingActRefuse("bad-input", "that id is taken");
}
