// One concept picture, for the signed-in client of the job only.
import { currentSeat } from "../../../../../../../server/seat";
import { conceptImage } from "../../../../../../../server/data/mine-concepts";
import { variantOf } from "../../../../../../../server/picture";

export async function GET(req: Request, { params }:
  { params: Promise<{ job: string; concept: string }> }) {
  const seat = await currentSeat();
  if (!seat?.client) return new Response(null, { status: 401 });
  const { job, concept } = await params;
  const bytes = await conceptImage(seat, seat.client, job, concept);
  if (!bytes) return new Response(null, { status: 404 });
  const sized = await variantOf(bytes, req.headers.get("accept") ?? "",
    new URL(req.url).searchParams.get("w"));
  const png = bytes[0] === 0x89;
  return new Response(Buffer.from(sized?.bytes ?? bytes), { headers: {
    "content-type": sized?.type ?? (png ? "image/png" : "image/jpeg"),
    "vary": "Accept",
    "cache-control": sized ? "private, max-age=600"
      : "private, no-store" } });
}
