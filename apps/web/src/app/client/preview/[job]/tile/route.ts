// One tile of a watermarked preview (LEDGER 4kv). It answers only with a
// valid signed link in the header, only to a signed-in client's person,
// only for that client's own job, and never with the whole file.
import { jobWaits } from "../../../../../server/talk-shut";
import { kit } from "../../../../../server/host";
import { NextResponse, type NextRequest } from "next/server";
import { verifyPreviewLink } from "../../../../../lib/preview-link";
import {
  PREVIEW_TOKEN_HEADER,
} from "../../../../../lib/preview-header";
import { requireClientPerson } from "../../../../../server/seat";
import { tileOf } from "../../../../../server/preview-tiles";
import {
  previewFolder, previewKey, readPreview,
} from "../../../../../server/preview-files";
import { releaseTool } from "../../../../../server/release-load";

const none = (status: number) => new NextResponse(null, { status,
  headers: { "cache-control": "no-store" } });

export async function GET(req: NextRequest,
  { params }: { params: Promise<{ job: string }> }) {
  const seat = await requireClientPerson();
  const { job } = await params;
  const key = previewKey();
  const folder = previewFolder();
  const token = req.headers.get(PREVIEW_TOKEN_HEADER) ?? "";
  if (!token) return none(401);
  if (!key || !folder || !verifyPreviewLink(key, job, token, Date.now())) {
    return none(403);
  }
  if (await jobWaits(seat, (await kit()).ports.store, seat.client, job)) {
    return none(404);
  }
  const kept = await readPreview(folder, seat.client, job);
  if (!kept) return none(404);
  // the kept file is not trusted to carry its mark: it is marked here
  const { release } = await releaseTool();
  const shown = await release({ bytes: kept, type: "image/jpeg", id: job },
    { approved: false });
  if (!shown) return none(404);
  const bytes = Buffer.from(shown.bytes);
  const tile = await tileOf(bytes,
    Number(req.nextUrl.searchParams.get("i")));
  if (!tile) return none(400);
  return new NextResponse(new Uint8Array(tile), { headers: {
    "content-type": "image/jpeg",
    "cache-control": "no-store, private",
    "content-disposition": "inline",
    "x-content-type-options": "nosniff" } });
}
