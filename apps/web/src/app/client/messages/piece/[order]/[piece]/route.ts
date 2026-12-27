import { orderWaits } from "../../../../../../server/talk-shut";
import { NextResponse } from "next/server";
import { seatOfRequest } from "../../../../../../server/api-v1";
import { fileOf } from "../../../../../../server/social-view";
import { kit } from "../../../../../../server/host";
import { releaseFacts, releaseTool }
  from "../../../../../../server/release-load";

const ID = /^[A-Za-z0-9][A-Za-z0-9_.-]{0,79}$/;

/** The picture of a post, to the client it was made for (cookie or
 * bearer); the client is the seat's, never the address's. */
export async function GET(req: Request, ctx: { params: Promise<
  { order: string; piece: string }> }) {
  const seat = await seatOfRequest(req);
  if (!seat) return new NextResponse("sign in", { status: 401 });
  if (seat.reader !== "client" || seat.client === null) {
    return new NextResponse("not allowed", { status: 403 });
  }
  const { order, piece } = await ctx.params;
  if (!ID.test(order) || !ID.test(piece)) {
    return new NextResponse("not found", { status: 404 });
  }
  const store = (await kit()).ports.store;
  if (await orderWaits(store, seat.client, order)) {
    return new NextResponse("not found", { status: 404 });
  }
  const n = Number(new URL(req.url).searchParams.get("n") ?? 0);
  const r = await fileOf(seat, seat.client, order, piece,
    Number.isInteger(n) && n >= 0 && n < 20 ? n : 0);
  if (!r.ok) return new NextResponse("not found", { status: 404 });
  // marked until this post is approved and the order paid (4kv)
  const { piecesFacts } = await releaseFacts();
  const out = await (await releaseTool()).release({ bytes: r.value.bytes,
    type: r.value.type, id: order },
  await piecesFacts(store, seat.client, order, piece));
  if (!out) return new NextResponse("not found", { status: 404 });
  return new NextResponse(new Uint8Array(out.bytes), { headers: {
    "Content-Type": out.type, "Cache-Control": "private, no-store",
    "X-Content-Type-Options": "nosniff" } });
}
