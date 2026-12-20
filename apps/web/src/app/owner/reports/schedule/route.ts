// Queues a report to be made on a rhythm. It writes one job to the
// queue and nothing else: no order, price, payment or client, and no
// sender (nothing is sent). Only the owner; same origin only.
import { isSubject, type Format, type Lang }
  from "../../../../owner/model";
import { filtersOf, queryOf } from "../../../../owner/scope";
import { isOwnerSeat } from "../../../../server/owner/access";
import { CADENCES, queueJob, type Cadence }
  from "../../../../server/owner/jobs";
import { currentSeat } from "../../../../server/seat";

export const dynamic = "force-dynamic";

export async function POST(req: Request): Promise<Response> {
  const seat = await currentSeat();
  if (!seat || !isOwnerSeat(seat)) {
    return new Response("Not found", { status: 404 });
  }
  const origin = req.headers.get("origin");
  if (origin && new URL(origin).host !== new URL(req.url).host) {
    return new Response("Wrong origin", { status: 403 });
  }
  const form = Object.fromEntries((await req.formData()).entries());
  const q = Object.fromEntries(Object.entries(form).map(([k, v]) =>
    [k, String(v)]));
  const format = q.format as Exclude<Format, "screen">;
  const cadence = q.cadence as Cadence;
  if (!isSubject(q.subject) || !["pdf", "xlsx", "csv"].includes(format)
    || !CADENCES.includes(cadence)) {
    return new Response("Choose a subject, a format and a rhythm.",
      { status: 400 });
  }
  const lang: Lang = q.lang === "ar" ? "ar" : "en";
  const email = seat.signer.userId.replace(/^owner-dashboard-/, "");
  queueJob({ subject: q.subject, filters: filtersOf(q), lang, format,
    cadence, to: email });
  const back = new URL("/owner/reports", req.url);
  back.search = `subject=${q.subject}&${queryOf(filtersOf(q))}`
    + `&lang=${lang}&queued=1`;
  return Response.redirect(back, 303);
}
