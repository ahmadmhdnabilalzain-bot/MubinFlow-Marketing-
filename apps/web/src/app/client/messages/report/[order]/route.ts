import { NextResponse } from "next/server";
import { withBase } from "../../../../../lib/base-path";
import { seatOfRequest } from "../../../../../server/api-v1";
import { records } from "../../../../../server/service-records";
import { loadServer } from "../../../../../server/load";

const ORDER = /^[\w.-]{1,64}$/;
const no = (status: number, why: string) =>
  new NextResponse(why, { status });

/** The monthly report's own link: the signed-in client whose order it is
 * goes on to their order page; anyone else gets a true 404, which the
 * streamed page itself cannot answer. */
export async function GET(req: Request, ctx: { params: Promise<
  { order: string }> }) {
  const seat = await seatOfRequest(req);
  if (!seat) return no(401, "sign in");
  if (seat.reader !== "client" || seat.client === null) {
    return no(404, "not found");
  }
  const { order } = await ctx.params;
  if (!ORDER.test(order)) return no(404, "not found");
  const doors = await loadServer<typeof import(
    "../../../../../server/search-doors-node")>("search-doors-node.ts");
  const v = await doors.searchViewOf(await records(), seat.client, order,
    "en");
  if (!v.found || !v.report) return no(404, "not found");
  return new NextResponse(null, { status: 307, headers: {
    Location: withBase("/client/messages?piece="
      + `${encodeURIComponent(`search/${order}`)}&view=report`),
    "Cache-Control": "private, no-store" } });
}
