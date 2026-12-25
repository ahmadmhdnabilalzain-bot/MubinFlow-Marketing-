import { NextResponse } from "next/server";
import { ideaPicture } from "../../../../../../server/logo-view";
import { seatOfRequest } from "../../../../../../server/api-v1";
import { releaseTool }
  from "../../../../../../server/release-load";

const ID = /^[A-Za-z0-9][A-Za-z0-9-]{0,59}$/;
const TYPES = ["image/png", "image/jpeg", "image/webp"];

/** The picture of one logo idea, to the client it was made for: the
 * client comes from the seat, never from the address. */
export async function GET(req: Request, ctx: { params: Promise<
  { order: string; id: string }> }) {
  const seat = await seatOfRequest(req);
  if (!seat) return new NextResponse("sign in", { status: 401 });
  const { order, id } = await ctx.params;
  if (seat.reader !== "client" || seat.client === null
    || !ID.test(order) || !ID.test(id)) {
    return new NextResponse("not found", { status: 404 });
  }
  const p = await ideaPicture(seat, seat.client, order, id);
  if (!p || !TYPES.includes(p.type)) {
    return new NextResponse("not found", { status: 404 });
  }
  // a logo idea is shown before the work is approved: marked (4kv)
  const { release } = await releaseTool();
  const shown = await release({ bytes: Buffer.from(p.base64, "base64"),
    type: p.type, id: order }, { approved: false });
  if (!shown) return new NextResponse("not found", { status: 404 });
  return new NextResponse(new Uint8Array(shown.bytes),
    { headers: { "Content-Type": shown.type, "Cache-Control":
      "private, no-store", "X-Content-Type-Options": "nosniff" } });
}
