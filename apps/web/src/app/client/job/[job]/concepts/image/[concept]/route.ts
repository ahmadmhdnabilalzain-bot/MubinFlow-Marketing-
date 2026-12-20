// One concept picture, for the signed-in client of the job only.
import { currentSeat } from "../../../../../../../server/seat";
import { conceptImage } from "../../../../../../../server/data/mine-concepts";

export async function GET(_r: Request, { params }:
  { params: Promise<{ job: string; concept: string }> }) {
  const seat = await currentSeat();
  if (!seat?.client) return new Response(null, { status: 401 });
  const { job, concept } = await params;
  const bytes = await conceptImage(seat, seat.client, job, concept);
  if (!bytes) return new Response(null, { status: 404 });
  const png = bytes[0] === 0x89;
  return new Response(Buffer.from(bytes), { headers: {
    "content-type": png ? "image/png" : "image/jpeg",
    "cache-control": "private, no-store" } });
}
