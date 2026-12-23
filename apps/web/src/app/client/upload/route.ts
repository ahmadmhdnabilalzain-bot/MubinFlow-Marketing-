// A client asks where to send a file. The answer is a signed address
// of the store, so a large film goes straight to storage and not
// through this server; `finish` then checks what arrived.
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { kit } from "../../../server/host";
import { clientOnly, giveTo, say, sendTo }
  from "../../../server/uploads";

export async function POST(req: NextRequest) {
  const who = await clientOnly();
  if (who.err) return who.err;
  const b = await req.json().catch(() => null) as
    { name?: unknown; size?: unknown; purpose?: unknown } | null;
  if (!b || typeof b.name !== "string" || typeof b.size !== "number") {
    return say(400, "Say the file's name and its size in bytes.");
  }
  const a = await (await kit()).ports.files.uploadAddress(who.client, {
    purpose: b.purpose === "model" ? "model" : "media", name: b.name,
    size: b.size, ttlSeconds: 900 });
  if (!a.ok) return say(422, a.message);
  const lost = await giveTo(a.url, who.client);
  if (lost) return lost;
  return NextResponse.json({ ok: true, upload: a.upload, method: a.method,
    url: sendTo(a.url), headers: a.headers, expiresAt: a.expiresAt },
  { headers: { "cache-control": "no-store" } });
}
