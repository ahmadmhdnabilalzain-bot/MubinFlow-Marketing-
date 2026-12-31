// No order waits undelivered without an open row, whatever held it up:
// one check at the end of every tick, for kinds nobody thought of too.
import { TEAM_QUEUE } from "@payroll/contract";
import { closeRows } from "./order-close";
import { raiseHeld } from "./social-order-held";
import type { Ctx } from "./social-order-ctx";
import type { PieceState } from "./social-order-types";


/** Still on its way by itself, or waiting on the client. */
const moving = (p: PieceState) => p.status !== "approved"
  && !(p.status === "held"
    && (p.check === "returned" || p.check === "unprepared"));

async function hasRow(c: Ctx, p: PieceState) {
  if (p.talkHeld?.length) return true;
  const q = await c.e.records.get<{ status: string }>(TEAM_QUEUE,
    `${c.client}/${c.order}/${p.id}/held`);
  return q?.status === "open";
}

async function stillOpen(c: Ctx) {
  for (const h of c.rec.stuck ?? []) {
    const got = await c.e.host.ports.store.get(c.client, "alarm",
      `talk-held/${h.alarm}`);
    if (got.ok && got.record.closedAt === undefined) return true;
  }
  return false;
}

export async function watchUndelivered(c: Ctx) {
  if (c.rec.delivered) {
    await closeRows(c.e, c.client, c.rec.stuck ?? [], "delivered", c.at);
    delete c.rec.stuck;
    return;
  }
  if (!c.rec.made || c.rec.pieces.some(moving)) return;
  for (const p of c.rec.pieces) if (await hasRow(c, p)) return;
  if (await stillOpen(c)) return;
  const names = (c.rec.notMade ?? []).map((x) => x.id).join(", ");
  const holder = {} as { talkHeld?: Ctx["rec"]["stuck"] };
  await raiseHeld(c, holder, [{ order: null, to: "account-manager", at: c.at,
    matter: `undelivered/${c.order}`, why: c.rec.pieces.length === 0
      ? `nothing is left to deliver (not made: ${names})`
      : "the order is not delivered and nothing else asks about it" }]);
  c.rec.stuck = holder.talkHeld;
}
