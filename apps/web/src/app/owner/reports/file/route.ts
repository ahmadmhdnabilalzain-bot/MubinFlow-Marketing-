// A report as a file. A read: it makes bytes from what is stored and
// changes nothing. Only the owner opens it; others meet a 404.
import { datasetFor } from "../../../../owner/build";
import { fileName, makeReport } from "../../../../owner/export";
import { isFormat, isSubject, type Lang } from "../../../../owner/model";
import { filtersOf } from "../../../../owner/scope";
import { isOwnerSeat } from "../../../../server/owner/access";
import { loadFacts } from "../../../../server/owner/facts";
import { currentSeat } from "../../../../server/seat";

export const dynamic = "force-dynamic";
const gone = () => new Response("Not found", { status: 404 });

export async function GET(req: Request): Promise<Response> {
  const seat = await currentSeat();
  if (!seat || !isOwnerSeat(seat)) return gone();
  const url = new URL(req.url);
  const q = Object.fromEntries(url.searchParams);
  const subject = q.subject, format = q.format;
  if (!isSubject(subject) || !isFormat(format) || format === "screen") {
    return new Response("Choose a subject and a format.", { status: 400 });
  }
  const lang: Lang = q.lang === "ar" ? "ar" : "en";
  const facts = await loadFacts(seat);
  if (!facts.ok) return gone();
  const d = datasetFor(facts.value, subject, filtersOf(q));
  if (!d) return gone();
  const made = makeReport(d, format, lang);
  return new Response(new Uint8Array(made.body), { headers: {
    "content-type": made.type, "cache-control": "no-store",
    "content-disposition":
      `attachment; filename="${fileName(d, lang, made.ext)}"` } });
}
