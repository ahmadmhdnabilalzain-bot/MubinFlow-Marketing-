import { NextResponse } from "next/server";
import { guidePdf } from "../../../../../server/data/mine-job";
import { seatOfRequest } from "../../../../../server/api-v1";

const JOB = /^[A-Za-z0-9][A-Za-z0-9-]{0,39}$/;

/** The set-up guide (5ei), to the signed-in client person whose job it
 * is. The client comes from the seat, never from the address. */
export async function GET(req: Request, ctx: {
  params: Promise<{ job: string }> }) {
  const seat = await seatOfRequest(req);
  if (!seat) return new NextResponse("sign in", { status: 401 });
  if (seat.reader !== "client" || seat.client === null) {
    return new NextResponse("not allowed", { status: 403 });
  }
  const { job } = await ctx.params;
  const lang = new URL(req.url).searchParams.get("lang") === "ar"
    ? "ar" : "en";
  if (!JOB.test(job)) return new NextResponse("not found", { status: 404 });
  const r = await guidePdf(seat, seat.client, job, lang);
  if (!r.ok) return new NextResponse("not found", { status: 404 });
  return new NextResponse(new Uint8Array(r.value.bytes), { headers: {
    "Content-Type": "application/pdf",
    "Content-Disposition": `attachment; filename="${r.value.name}"`,
    "Cache-Control": "private, no-store",
    "X-Content-Type-Options": "nosniff" } });
}
