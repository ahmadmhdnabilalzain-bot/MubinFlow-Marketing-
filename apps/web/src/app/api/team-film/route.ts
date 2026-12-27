import { NextResponse } from "next/server";
import { createReadStream } from "node:fs";
import { Readable } from "node:stream";
import { parseRange, typeOf } from "../../../server/files";
import { currentSeat } from "../../../server/seat";
import { itemFilm } from "../../../server/team/film-file";

/** The film of a queue item, to a signed-in team member only. The
 * browser names the item, never a path. */
export async function GET(req: Request) {
  const seat = await currentSeat();
  if (!seat) return new NextResponse("sign in", { status: 401 });
  const f = await itemFilm(seat,
    new URL(req.url).searchParams.get("id") ?? "");
  if (!f) return new NextResponse("not found", { status: 404 });
  const range = parseRange(req.headers.get("range"), f.size);
  if (range === "bad") return new NextResponse(null, { status: 416,
    headers: { "Content-Range": `bytes */${f.size}` } });
  const part = range === "none" ? null : range;
  const stream = createReadStream(f.file, part ?? {});
  return new NextResponse(Readable.toWeb(stream) as unknown as
    ReadableStream, { status: part ? 206 : 200, headers: {
    "Content-Type": typeOf(f.name), "Accept-Ranges": "bytes",
    "Content-Length": String(part ? part.end - part.start + 1 : f.size),
    ...(part ? { "Content-Range":
      `bytes ${part.start}-${part.end}/${f.size}` } : {}),
    "Cache-Control": "private, no-store",
    "X-Content-Type-Options": "nosniff" } });
}
