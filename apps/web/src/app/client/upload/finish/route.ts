// After the browser's send: the size and the type of what arrived are
// checked, and the file is kept, or refused in words and removed. A
// file for the paid ads is also recorded and judged per platform.
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { kit } from "../../../../server/host";
import { keepAdFile } from "../../../../server/ad-file";
import { clientOnly, say } from "../../../../server/uploads";

export async function POST(req: NextRequest) {
  const who = await clientOnly();
  if (who.err) return who.err;
  const b = await req.json().catch(() => null) as
    { upload?: unknown; use?: unknown; platforms?: unknown } | null;
  if (!b || typeof b.upload !== "string") {
    return say(400, "Say which upload is finished.");
  }
  const k = await kit();
  const r = await k.ports.files.finishUpload(who.client, b.upload);
  if (!r.ok) return say(r.code === "not-found" ? 404 : 422, r.message);
  let unfit: string[] | undefined;
  if (b.use === "ad-media" || b.use === "ad-logo" || b.use === "ad-film") {
    const kept = await keepAdFile(k, who.client, r.ref,
      Array.isArray(b.platforms) ? b.platforms.map(String) : [],
      b.use);
    if (!kept.ok) return say(422, kept.why);
    unfit = kept.unfit;
  }
  return NextResponse.json({ ok: true, ref: r.ref, size: r.size,
    ...(unfit ? { unfit } : {}) },
    { headers: { "cache-control": "no-store" } });
}
