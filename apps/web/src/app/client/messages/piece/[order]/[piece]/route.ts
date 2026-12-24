import { NextResponse } from "next/server";
import { seatOfRequest } from "../../../../../../server/api-v1";
import { fileOf } from "../../../../../../server/social-view";
import { variantOf } from "../../../../../../server/picture";
import { kit } from "../../../../../../server/host";
import { piecesFacts } from "../../../../../../server/release-facts";
import { release }
  from "../../../../../../../../../tools/lib/release.mjs";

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
  const n = Number(new URL(req.url).searchParams.get("n") ?? 0);
  const r = await fileOf(seat, seat.client, order, piece,
    Number.isInteger(n) && n >= 0 && n < 20 ? n : 0);
  if (!r.ok) return new NextResponse("not found", { status: 404 });
  // marked until this post is approved and the order paid (4kv); the
  // sized copy is cut from whatever release() let go
  const store = (await kit()).ports.store;
  const free = await release({ bytes: r.value.bytes, type: r.value.type,
    id: order }, await piecesFacts(store, seat.client, order, piece));
  if (!free) return new NextResponse("not found", { status: 404 });
  const sized = free.type.startsWith("image/")
    ? await variantOf(free.bytes, req.headers.get("accept") ?? "",
      new URL(req.url).searchParams.get("w")) : null;
  const out = sized ?? free;
  // a sized picture may stay in the client's own browser, so that the
  // neighbour fetched ahead is not fetched twice
  return new NextResponse(new Uint8Array(out.bytes), { headers: {
    "Content-Type": out.type, "Vary": "Accept",
    "Cache-Control": sized ? "private, max-age=600" : "private, no-store",
    "X-Content-Type-Options": "nosniff" } });
}
