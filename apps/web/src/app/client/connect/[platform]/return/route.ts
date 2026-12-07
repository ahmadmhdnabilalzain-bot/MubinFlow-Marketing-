// The platform sent the client back with a code (or a refusal): the
// connector exchanges it and links the account, or says why not.
import { NextResponse, type NextRequest } from "next/server";
import { platformParam } from "../../../../../lib/platforms";
import { kit } from "../../../../../server/host";
import { requireClientPerson } from "../../../../../server/seat";
import { setupOf } from "../../../../../server/data/mine-setup";

const SETUP = "/client/setup?step=platforms";

export async function GET(req: NextRequest,
  { params }: { params: Promise<{ platform: string }> }) {
  const platform = platformParam((await params).platform);
  const seat = await requireClientPerson();
  const q = req.nextUrl.searchParams;
  const setup = await setupOf(seat, seat.client);
  const typed = setup.ok ? setup.value.links
    .find((l) => l.platform === platform)?.url : undefined;
  const r = await (await kit()).connect.complete({ client: seat.client,
    platform, session: seat.session, state: q.get("state") ?? "",
    ...(q.get("code") ? { code: q.get("code")! } : {}),
    ...(q.get("error") ? { error: q.get("error")! } : {}),
    ...(typed ? { typed } : {}) });
  const to = r.ok ? `${SETUP}&r=ok` : `${SETUP}&e=${r.code}&m=`
    + encodeURIComponent(r.message.slice(0, 200));
  return NextResponse.redirect(new URL(to, req.url), 303);
}
