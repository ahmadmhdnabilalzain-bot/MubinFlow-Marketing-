import { NextResponse } from "next/server";
import { seatOfRequest } from "../../../../../../server/api-v1";
import { pictureOf } from "../../../../../../server/social-view";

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
  const r = await pictureOf(seat, seat.client, order, piece);
  if (!r.ok) return new NextResponse("not found", { status: 404 });
  return new NextResponse(new Uint8Array(r.value), { headers: {
    "Content-Type": "image/png", "Cache-Control": "private, no-store",
    "X-Content-Type-Options": "nosniff" } });
}
