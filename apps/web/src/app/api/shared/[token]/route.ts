// A client's picture or film for an outside service that must fetch it:
// no sign-in, but the address is signed by us and runs out.
import { NextResponse } from "next/server";
import { Readable } from "node:stream";
import { sizeOfFile, streamFile } from "../../../../server/files";
import { releaseFacts, releaseTool }
  from "../../../../server/release-load";
import { kit } from "../../../../server/host";

const gone = () => new NextResponse("not found", { status: 404 });

export async function GET(_req: Request,
  ctx: { params: Promise<{ token: string }> }) {
  const { token } = await ctx.params;
  const prod = (await kit()).prod as { openShared?(t: string):
    { client: string; ref: string } | undefined } | undefined;
  const at = prod?.openShared?.(token);
  if (!at || await sizeOfFile(at.client, at.ref) === null) return gone();
  // a shared link is how publishing fetches (4kv): an outside service
  // gets the original once cleared, and otherwise nothing, never a
  // marked copy that it would then post
  const facts = await (await releaseFacts()).refFacts(
    (await kit()).ports.store, at.client, at.ref);
  if (facts !== "own"
    && !(await releaseTool()).mayGoClean(facts)) return gone();
  const f = await streamFile(at.client, at.ref);
  if (!f) return gone();
  return new NextResponse(Readable.toWeb(Readable.from(f.stream)) as
    unknown as ReadableStream, { headers: { "Content-Type": f.type,
    "Content-Length": String(f.size), "Cache-Control": "private, no-store",
    "X-Content-Type-Options": "nosniff" } });
}
