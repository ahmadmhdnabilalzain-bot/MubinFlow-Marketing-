import { NextResponse } from "next/server";
import { zipOf } from "../../../../../../server/data/mine-thread";
import { seatOfRequest } from "../../../../../../server/api-v1";

const JOB = /^[A-Za-z0-9][A-Za-z0-9-]{0,39}$/;

/** The delivered zip, to the signed-in client person whose order
 * it is: by the web cookie or by the mobile app's bearer token. The
 * client comes from the seat, never from the address: another
 * client's job number finds no delivery under this
 * seat's client. */
export async function GET(req: Request, ctx: { params: Promise<
  { job: string; version: string }> }) {
  const seat = await seatOfRequest(req);
  if (!seat) return new NextResponse("sign in", { status: 401 });
  if (seat.reader !== "client" || seat.client === null) {
    return new NextResponse("not allowed", { status: 403 });
  }
  const { job, version } = await ctx.params;
  const v = Number(version);
  if (!JOB.test(job) || !Number.isInteger(v) || v < 1) {
    return new NextResponse("not found", { status: 404 });
  }
  const r = await zipOf(seat, seat.client, job, v);
  if (!r.ok) return new NextResponse("not found", { status: 404 });
  return new NextResponse(new Uint8Array(r.value.bytes), { headers: {
    "Content-Type": "application/zip",
    "Content-Disposition":
      `attachment; filename="${r.value.name.replace(/[^\w.-]/g, "_")}"`,
    "Cache-Control": "private, no-store",
    "X-Content-Type-Options": "nosniff" } });
}
