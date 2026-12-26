import { kit } from "../../../../../server/host";
import { fileHeld } from "../../../../../server/made-work";
import { NextResponse } from "next/server";
import { Readable } from "node:stream";
import {
  fileAllowed, parseRange, sizeOfFile, streamFile,
  typeOf,
} from "../../../../../server/files";
import { copyOfRef } from "../../../../../server/release-ref";
import { currentSeat } from "../../../../../server/seat";

/** A kept file (a picture, a frame, a film), if the seat may open it.
 * It is sent in pieces, never held whole; a `Range` is answered with
 * 206 and a `Content-Range`, so a film can be played and sought. */
export async function GET(req: Request, ctx: { params: Promise<
  { client: string; ref: string[] }> }) {
  const seat = await currentSeat();
  if (!seat) return new NextResponse("sign in", { status: 401 });
  const { client, ref } = await ctx.params;
  const key = ref.join("/");
  if (!/^[A-Za-z0-9][A-Za-z0-9_.-]{0,79}$/.test(client)
    || ref.some((x) => x === ".." || x === "." || x === "")) {
    return new NextResponse("not found", { status: 404 });
  }
  if (!(await fileAllowed(seat, client, key))) {
    return new NextResponse("not allowed", { status: 403 });
  }
  // a client gets our work clean only once approved and paid (4kv); the
  // agency's own people are not a delivery
  if (seat.reader !== "operator") {
    if (await fileHeld((await kit()).ports.store, client, key)) {
      return new NextResponse("not found", { status: 404 });
    }
    const type = typeOf(key);
    const copy = await copyOfRef(client, key, type);
    if (copy === null) return new NextResponse("not found",
      { status: 404 });
    if (copy !== "clean") {
      return new NextResponse(new Uint8Array(copy.bytes), { headers: {
        "Content-Type": copy.type, "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff" } });
    }
  }
  const size = await sizeOfFile(client, key);
  if (size === null) return new NextResponse("not found", { status: 404 });
  const range = parseRange(req.headers.get("range"), size);
  if (range === "bad") return new NextResponse(null, { status: 416,
    headers: { "Content-Range": `bytes */${size}` } });
  const f = await streamFile(client, key,
    range === "none" ? undefined : range);
  if (!f) return new NextResponse("not found", { status: 404 });
  const part = range === "none" ? null : range;
  return new NextResponse(Readable.toWeb(Readable.from(f.stream)) as
    unknown as ReadableStream, { status: part ? 206 : 200, headers: {
    "Content-Type": f.type, "Accept-Ranges": "bytes",
    "Content-Length": String(part ? part.end - part.start + 1 : f.size),
    ...(part ? { "Content-Range":
      `bytes ${part.start}-${part.end}/${f.size}` } : {}),
    "Cache-Control": "private, max-age=60",
    "X-Content-Type-Options": "nosniff" } });
}
