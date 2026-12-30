// The tuner of one order (LEDGER 4tj: the export is the client's own
// piece, never a pack). Only a signed-in client's person, only for that
// client's own order: the record is read from that client's folder, so
// another client's job number finds nothing. The page, its interfaces
// and its files all answer here, told apart by the query (a Next route
// cannot share its path with a page).
import { jobWaits } from "../../../../server/talk-shut";
import { NextResponse, type NextRequest } from "next/server";
import {
  marketingOrderServe, marketingOrderTuneRead,
} from "../../../../../../../packages/site-editor/src/order-export";
import { withBase } from "../../../../lib/base-path";
import { requireClientPerson } from "../../../../server/seat";
import { kit } from "../../../../server/host";
import { orderOfJob } from "../../../../server/data/mine-concepts";
import { releaseFacts, releaseTool }
  from "../../../../server/release-load";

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
  if (await jobWaits(seat, (await kit()).ports.store, seat.client, job)) {
    return refuse(404, "there is no such order to tune");
  }
  const order = await marketingOrderTuneRead(folder, seat.client, job);
  if (!order) return refuse(404, "there is no such order to tune");
  const r = await marketingOrderServe(order, req.nextUrl.searchParams,
    withBase(`/client/tune/${encodeURIComponent(job)}`));
  // until the client has approved and paid, the page and its pictures
  // carry the mark and the export does not leave (4kv)
  const kind = r.type.split(";")[0]!;
  const work = /^(image|video)\/|^text\/html$/.test(kind);
  const isExport = req.nextUrl.searchParams.get("api") === "export";
  let body: string | Uint8Array<ArrayBuffer> = typeof r.body === "string"
    ? r.body : new Uint8Array(r.body);
  let type = r.type;
  if (r.status === 200 && (work || isExport)) {
    const k = await kit();
    const orderNo = await orderOfJob(seat, seat.client, job);
    const { jobFacts } = await releaseFacts();
    const { mayGoClean, release } = await releaseTool();
    const facts = await jobFacts(k.ports.store, seat.client, job, orderNo);
    if (!mayGoClean(facts)) {
      if (isExport) return refuse(403, "the export opens once you have "
        + "approved the work and it is paid for");
      const out = await release({ bytes: Buffer.from(body), type: kind,
        id: job }, facts);
      if (!out) return refuse(404, "there is no such file");
      body = new Uint8Array(out.bytes);
      type = kind === "text/html" ? r.type : out.type;
    }
  }
  return new NextResponse(body,
    { status: r.status, headers: { ...HEADERS, "content-type": type } });
}
