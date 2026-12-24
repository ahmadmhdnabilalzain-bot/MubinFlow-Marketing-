// A client's picture or film for an outside service that must fetch it:
// no sign-in, but the address is signed by us and runs out.
import { NextResponse } from "next/server";
import { Readable } from "node:stream";
import { sizeOfFile, streamFile, typeOf }
  from "../../../../server/files";
import { copyOfRef } from "../../../../server/release-ref";
import { kit } from "../../../../server/host";

const gone = () => new NextResponse("not found", { status: 404 });

export async function GET(_req: Request,
  ctx: { params: Promise<{ token: string }> }) {
  const { token } = await ctx.params;
  const prod = (await kit()).prod as { openShared?(t: string):
    { client: string; ref: string } | undefined } | undefined;
  const at = prod?.openShared?.(token);
  if (!at || await sizeOfFile(at.client, at.ref) === null) return gone();
  // a shared link is a delivery too: publishing fetches through it (4kv)
  const copy = await copyOfRef(at.client, at.ref, typeOf(at.ref));
  if (copy === null) return gone();
  if (copy !== "clean") {
    return new NextResponse(new Uint8Array(copy.bytes), { headers: {
      "Content-Type": copy.type, "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff" } });
  }
  const f = await streamFile(at.client, at.ref);
  if (!f) return gone();
  return new NextResponse(Readable.toWeb(Readable.from(f.stream)) as
    unknown as ReadableStream, { headers: { "Content-Type": f.type,
    "Content-Length": String(f.size), "Cache-Control": "private, no-store",
    "X-Content-Type-Options": "nosniff" } });
}
