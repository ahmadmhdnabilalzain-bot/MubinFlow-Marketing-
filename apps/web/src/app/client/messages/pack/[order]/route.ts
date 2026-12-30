import { NextResponse } from "next/server";
import { readZip } from "@payroll/marketing-worker-service/zip-store";
import { seatOfRequest } from "../../../../../server/api-v1";
import { records } from "../../../../../server/service-records";
import { loadServer } from "../../../../../server/load";
import { releaseTool } from "../../../../../server/release-load";

const ORDER = /^[\w.-]{1,64}$/;
const no = (status: number, why: string) =>
  new NextResponse(why, { status });

/** The delivered search pack, to the signed-in client person whose order
 * it is (LEDGER 4rx). The client comes from the seat, never from the
 * address: another client's order is not found under this one. */
export async function GET(req: Request, ctx: { params: Promise<
  { order: string }> }) {
  const seat = await seatOfRequest(req);
  if (!seat) return no(401, "sign in");
  if (seat.reader !== "client" || seat.client === null) {
    return no(403, "not allowed");
  }
  const { order } = await ctx.params;
  if (!ORDER.test(order)) return no(404, "not found");
  const doors = await loadServer<typeof import(
    "../../../../../server/search-doors-node")>("search-doors-node.ts");
  const pack = await doors.searchPack(await records(), seat.client, order);
  // a zip cannot be marked: it leaves only once approved and paid (4kv)
  if (!pack || !(await releaseTool()).mayGoClean(pack)) {
    return no(404, "not found");
  }
  const bytes = readZip(seat.client, pack.ref);
  if (!bytes) return no(404, "not found");
  return new NextResponse(new Uint8Array(bytes), { headers: {
    "Content-Type": "application/zip",
    "Content-Disposition":
      `attachment; filename="${pack.name.replace(/[^\w.-]/g, "_")}"`,
    "Cache-Control": "private, no-store",
    "X-Content-Type-Options": "nosniff" } });
}
