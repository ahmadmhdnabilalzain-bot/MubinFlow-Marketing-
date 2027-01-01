// The client owner says no to a piece or a document, with a comment.
// A piece goes back to its maker as changes-requested and leaves the
// client's queue; a document goes back through the status machine. The
// comment is kept as a record the maker and the operator read, and an
// audit entry says who asked.
import { marketingSlotKey } from "./piece-id";
import {
  marketingPostToMaker, type MarketingGoneBack,
} from "./changes-post";
import { marketingSentBackRow } from "./sent-back";
import type { MarketingEnvelope, MarketingSigner }
  from "@payroll/contract";
import { marketingOk, type MarketingStoreOps } from "../ports";
import {
  marketingDoor, marketingKeyedId, marketingRefuseInternal,
  marketingSafely,
} from "./common";
import { MarketingChangesIn } from "./changes-input";
import { marketingOrderOfChange } from "./order-words";
import { marketingReturnDocument } from "./queue-document";
import { marketingFindDocument } from "./queue-docs";
import { marketingAuditSigner, marketingSeat, marketingTx,
} from "./queue-seat";
import {
  marketingActRefuse, type MarketingActAnswer, type MarketingActPorts,
} from "./queue-types";

type Ports = MarketingActPorts;
type In = NonNullable<ReturnType<typeof MarketingChangesIn.parse>>;
const OWNER = ["client-owner"] as const;
const OPEN = ["stored", "held", "awaiting-holder"];
const SENDABLE = ["draft", "ready", "scheduled"];
const OUT = "this post has already gone out, so it cannot be changed; "
  + "your account manager has your words";
const DOWN = "this post was taken down, so there is nothing to change; "
  + "your account manager has your words";
const PAST = [OUT, DOWN];

/** A rule read inside the write itself: why not, or null. */
type Allow = (s: MarketingStoreOps) => Promise<string | null>;

/** Makes the service that sends things back. */
export function marketingChanges(ports: Ports) {
  return {
    /** Says no to a piece or a document, with a comment. */
    ask: (i: unknown, allow?: Allow) => marketingSafely(
      () => ask(ports, i, allow), marketingRefuseInternal),
  };
}

/** The service that sends things back. */
export type MarketingChanges = ReturnType<typeof marketingChanges>;

type Go = { s: MarketingStoreOps; i: In; signer: MarketingSigner;
  now: string; today: string };

type Moved = MarketingActAnswer<{ post: string;
  returned?: MarketingGoneBack; lost?: boolean; unread?: boolean;
  /** How a returned document stood before. */
  was?: Pick<MarketingEnvelope, "status" | "signOff"> }>;

async function piece(g: Go, action: string): Promise<Moved> {
  const a = await g.s.get(g.i.client, "action", action);
  if (!a.ok) return marketingActRefuse("not-found", "no such action");
  const act = a.record;
  const asked = act.allowedBy.by === "awaiting"
    && act.allowedBy.person === "client";
  // only a post truly out, or going out this moment, is past changing
  const sent = act.payload.type === "post"
    ? await g.s.get(g.i.client, "post", act.payload.ref) : undefined;
  const stands = sent?.ok ? sent.record.state : undefined;
  if (stands === "public" || stands === "publishing") {
    return marketingActRefuse("action-closed", OUT);
  }
  if (stands === "removed") {
    return marketingActRefuse("action-closed", DOWN);
  }
  // one that failed never went out: its closed action is no bar
  const failed = stands === "failed";
  if (!(failed || OPEN.includes(act.state)) || act.payload.type !== "post"
    || !(asked || act.allowedBy.by === "person")) {
    return marketingActRefuse("not-asked", "this piece is not asked of "
      + "the client now");
  }
  const p = await g.s.get(g.i.client, "post", act.payload.ref);
  if (!p.ok) return marketingActRefuse("not-found", "no such piece");
  if (!(failed || SENDABLE.includes(p.record.state))) {
    return marketingActRefuse("action-closed", "the piece has gone on");
  }
  const w = await g.s.replace(g.i.client, "post",
    { ...p.record, state: "changes-requested" }, p.version);
  const x = await g.s.replace(g.i.client, "action",
    { ...act, state: "cancelled", answerData: { outcome: "returned",
      reason: g.i.wordsData, change: g.i.id } }, a.version);
  if (!w.ok || !x.ok) return marketingActRefuse("store-failed",
    "the piece could not be sent back");
  const went = await marketingPostToMaker(g.s, g.i.client, g.signer,
    g.today, p.record, act.item?.type === "calendar-slot"
      ? marketingSlotKey(act.item.id) : act.item?.id);
  return marketingOk({ post: act.payload.ref, ...went });
}

async function document(g: Go, about: Extract<In["about"],
  { type: "document" }>): Promise<Moved> {
  const had = await marketingFindDocument(g.s, g.i.client, about);
  const before = had.ok ? had.found.record.envelope : undefined;
  const r = await marketingReturnDocument(g.s, { client: g.i.client,
    signer: g.signer, today: g.today, artifact: about.artifact,
    version: about.version, proof: "returned with a comment",
    ...(about.period ? { period: about.period } : {}),
    ...(about.key ? { key: about.key } : {}) });
  return r.ok ? marketingOk({ post: "", ...before ? { was: {
    status: before.status,
    ...before.signOff ? { signOff: before.signOff } : {} } } : {} }) : r;
}

/** Whether this very change (same id, same thing, same words) is
 * already recorded. */
async function alreadySent(s: MarketingStoreOps, i: In): Promise<boolean> {
  const had = await s.get(i.client, "client-change", i.id);
  if (!had.ok || had.record.wordsData !== i.wordsData) return false;
  const was = had.record.about;
  if (i.about.type === "piece") {
    return was.type === "piece" && was.action === i.about.action;
  }
  return was.type === "document" && was.artifact === i.about.artifact
    && was.version === i.about.version && was.period === i.about.period
    && was.key === i.about.key;
}

async function ask(p: Ports, input: unknown, allow?: Allow):
  Promise<MarketingActAnswer<{ id: string }>> {
  const d = marketingDoor(MarketingChangesIn, input);
  if (!d.ok) return d;
  const i = d.value;
  const seat = await marketingSeat(p, i.session, i.client, OWNER);
  const day = await p.clock.localDate();
  if (!seat.ok) return seat;
  if (!day.ok) return marketingActRefuse("no-clock", day.message);
  const tx = await marketingTx(p.store, i.client, async (s) => {
    // the same change sent again is answered as it was
    if (await alreadySent(s, i)) return marketingOk({});
    const why = allow ? await allow(s) : null;
    if (why !== null) return marketingActRefuse("rule-refused", why);
    const g = { s, i, signer: seat.signer, now: seat.now, today: day.date };
    const moved = i.about.type === "piece"
      ? await piece(g, i.about.action) : await document(g, i.about);
    if (!moved.ok) return moved;
    const order = await marketingOrderOfChange(s, i.client, i.about);
    const w = await s.create(i.client, "client-change", { id: i.id,
      ...order ? { order } : {},
      client: i.client, by: seat.signer, about: i.about.type === "piece"
        ? { type: "piece", post: moved.post, action: i.about.action,
          ...(moved.returned?.length
            ? { returned: moved.returned } : {}) }
        : { ...i.about, ...(moved.was ? { was: moved.was } : {}) },
      ...(i.revision && i.about.type === "piece"
        ? { revision: i.revision } : {}),
      wordsData: i.wordsData, at: seat.now });
    if (!w.ok && w.code !== "exists") {
      return marketingActRefuse("store-failed", w.message);
    }
    // where no maker takes it, a person is told
    if (i.about.type === "piece" && !moved.returned?.length) {
      await marketingSentBackRow(s, i.client, `sent back ${i.id}`,
        "The client asks a change on a post.", i.wordsData, seat.now);
    }
    // a part that could not be read is told by that name, never as taken
    if (i.about.type === "piece" && moved.unread) {
      await marketingSentBackRow(s, i.client, `not read ${i.id}`,
        "A part of a post the client sent back could not be read, so it "
        + "has not reached its maker.", i.wordsData, seat.now);
    }
    // a part no maker took is told too, and stays until answered
    if (i.about.type === "piece" && moved.lost && moved.returned?.length) {
      await marketingSentBackRow(s, i.client, `not taken ${i.id}`,
        "A part of a post the client sent back reached no maker.",
        i.wordsData, seat.now);
    }
    return marketingOk({});
  });
  // their words still reach a person, though the change cannot be made
  if (!tx.ok && i.about.type === "piece" && PAST.includes(tx.message)) {
    await marketingSentBackRow(p.store, i.client, `too late ${i.id}`,
      tx.message === OUT
        ? "The client asks a change on a post that has already gone out."
        : "The client asks a change on a post that was taken down.",
      i.wordsData, seat.now);
  }
  if (!tx.ok) return tx as never;
  const refers = i.about.type === "piece" ? i.about.action
    : marketingKeyedId("document", i.client, i.about.artifact,
      String(i.about.version));
  const a = await marketingAuditSigner(p, i.client, seat.signer, seat.now,
    i.about.type === "piece" ? "release" : "move", [refers],
    marketingKeyedId("audit-changes", i.client, i.id));
  return a.ok ? marketingOk({ id: i.id }) : a;
}
