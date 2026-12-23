// The client's TikTok choices, post by post: read and saved for the
// signed-in client only, in the records the scheduling order reads. The
// checks and the writer are the worker's own, loaded by file address as
// Node loads them, never bundled; this file holds the seat checks.
import { loadServer } from "../load";
import type { Seat } from "../seat";
import { no, seatFor, yes, type Result } from "./common";

type Worker = typeof import(
  "../../../../../packages/worker-service/src/schedule-post-tiktok");
type Form = typeof import(
  "../../../../../packages/host-prod/src/social-form");
export type WaitingPost = Awaited<ReturnType<Worker["waitingPosts"]>>[0];
export type Choice = Parameters<Worker["saveChoice"]>[4];

const OWN = ["client-owner", "client-member"] as const;

/** The seat's own client, its records and the worker's doors. */
async function mine(seat: Seat) {
  const client = seat.client;
  if (!client) return no("not-found", "this is a client's own page");
  const s = await seatFor(seat, client, OWN);
  if (!s.ok) return s;
  const form = await loadServer<Form>(
    "../../../../packages/host-prod/src/social-form.ts");
  const records = form.socialFormRecords(s.value.prod);
  if (!records) return no("not-connected", "the choices cannot be kept yet");
  const worker = await loadServer<Worker>(
    "../../../../packages/worker-service/src/schedule-post-tiktok.ts");
  return yes({ client, worker, records: records as Parameters<
    Worker["waitingPosts"]>[0] });
}

export async function tiktokPosts(seat: Seat):
  Promise<Result<WaitingPost[]>> {
  const m = await mine(seat);
  if (!m.ok) return m;
  const { worker, records, client } = m.value;
  return yes(await worker.waitingPosts(records, client,
    new Date().toISOString()));
}

/** Saves one post's choices under the person's own name; the answer is
 * why not, in a word the page has a line for. */
export async function saveTiktokChoice(seat: Seat, order: string,
  piece: string, c: Choice): Promise<string> {
  const m = await mine(seat);
  if (!m.ok) return "no-post";
  const { worker, records, client } = m.value;
  const r = await worker.saveChoice(records, client, order, piece, c,
    seat.signer.name, new Date().toISOString());
  return r.ok ? "ok" : r.why;
}
