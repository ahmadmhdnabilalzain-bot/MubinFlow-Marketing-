// The server's own sink for an upload address (a store that is a folder
// or a database): the file is taken as a stream, in pieces, and never
// held whole. A store reached by a signed address of its own does not
// use this.
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { maintenanceReply } from "../../../../lib/maintenance";
import { kit } from "../../../../server/host";
import { clientOnly, givenTo, say } from "../../../../server/uploads";

export async function PUT(req: NextRequest,
  { params }: { params: Promise<{ token: string }> }) {
  const down = maintenanceReply(new URL(req.url).pathname);
  if (down) return down;
  const who = await clientOnly();
  if (who.err) return who.err;
  const { token } = await params;
  if (!/^[0-9a-f]{24}$/.test(token) || !req.body) {
    return say(400, "Send the file as the body of the request.");
  }
  if (!givenTo(token, who.client)) {
    return say(403, "This upload address is not yours, or has expired.");
  }
  const r = await (await kit()).ports.files.receiveUpload(token,
    req.body as unknown as AsyncIterable<Uint8Array>);
  return r.ok ? new NextResponse(null, { status: 204 })
    : say(422, r.message);
}
