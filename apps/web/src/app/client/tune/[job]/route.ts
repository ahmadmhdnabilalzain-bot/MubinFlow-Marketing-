// The tuner of one order (LEDGER 4tj: the export is the client's own
// piece, never a pack). Only a signed-in client's person, only for that
// client's own order: the record is read from that client's folder, so
// another client's job number finds nothing. The page, its interfaces
// and its files all answer here, told apart by the query (a Next route
// cannot share its path with a page).
import { NextResponse, type NextRequest } from "next/server";
import {
  marketingOrderServe, marketingOrderTuneRead,
} from "../../../../../../../packages/site-editor/src/order-export";
import { withBase } from "../../../../lib/base-path";
import { requireClientPerson } from "../../../../server/seat";

const HEADERS = { "cache-control": "no-store, private",
  "x-content-type-options": "nosniff" };

const refuse = (status: number, why: string) => new NextResponse(why,
  { status, headers: { ...HEADERS, "content-type": "text/plain" } });

const tuneFolder = (env: Record<string, string | undefined>
  = process.env) => env.MARKETING_TUNE_FOLDER ?? null;

export async function GET(req: NextRequest,
  { params }: { params: Promise<{ job: string }> }) {
  const seat = await requireClientPerson();
  const { job } = await params;
  const folder = tuneFolder();
  if (!folder) return refuse(404, "the tuner is not set up");
  const order = await marketingOrderTuneRead(folder, seat.client, job);
  if (!order) return refuse(404, "there is no such order to tune");
  const r = await marketingOrderServe(order, req.nextUrl.searchParams,
    withBase(`/client/tune/${encodeURIComponent(job)}`));
  return new NextResponse(
    typeof r.body === "string" ? r.body : new Uint8Array(r.body),
    { status: r.status, headers: { ...HEADERS, "content-type": r.type } });
}
