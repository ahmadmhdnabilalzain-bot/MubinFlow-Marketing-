import { NextResponse } from "next/server";
import { searchZipOf } from "../../../../../../server/data/mine-search";
import { seatOfRequest } from "../../../../../../server/api-v1";

const ORDER = /^[A-Za-z0-9][\w.-]{0,63}$/;

/** The search order's pack, to its own client: by the web cookie or by
 * the mobile app's bearer token. The client comes from the seat, never
 * from the address. */
export async function GET(req: Request, ctx: { params: Promise<
  { order: string }> }) {
  const seat = await seatOfRequest(req);
  if (!seat) return new NextResponse("sign in", { status: 401 });
  if (seat.reader !== "client" || seat.client === null) {
    return new NextResponse("not allowed", { status: 403 });
  }
  const { order } = await ctx.params;
  if (!ORDER.test(order)) {
    return new NextResponse("not found", { status: 404 });
  }
  const r = await searchZipOf(seat, seat.client, order);
  if (!r.ok) return new NextResponse("not found", { status: 404 });
  return new NextResponse(new Uint8Array(r.value.bytes), { headers: {
    "Content-Type": "application/zip",
    "Content-Disposition":
      `attachment; filename="${r.value.name.replace(/[^\w.-]/g, "_")}"`,
    "Cache-Control": "private, no-store",
    "X-Content-Type-Options": "nosniff" } });
}
