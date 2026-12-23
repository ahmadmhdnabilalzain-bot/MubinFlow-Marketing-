// The platform sent the client back with a code (or a refusal): the
// connector exchanges it and links the account, or says why not.
import { NextResponse, type NextRequest } from "next/server";
import { cookiePath, withBase } from "../../../../../lib/base-path";
import { platformParam } from "../../../../../lib/platforms";
import { kit } from "../../../../../server/host";
import {
  CONNECT_COOKIE, requireClientPerson,
} from "../../../../../server/seat";
import { setupOf } from "../../../../../server/data/mine-setup";

const SETUP = "/client/setup?step=platforms";
/** The id the ads connect's return address carries (host-prod). */
const ADS_RETURN = "zernio";

export async function GET(req: NextRequest,
  { params }: { params: Promise<{ id: string }> }) {
  const id = (await params).id;
  // an ads account is linked on Zernio's own page; the client comes back
  // here only to be sent on (the order's next tick reads the account)
  if (id === ADS_RETURN) {
    await requireClientPerson();
    return NextResponse.redirect(new URL(withBase(`${SETUP}&r=ok`),
      req.url), 303);
  }
  const platform = platformParam(req.cookies.get(CONNECT_COOKIE)?.value
    ?? id);
  const k = await kit();
  if (k.connect.returnId(platform) !== id) return NextResponse.redirect(
    new URL(withBase(`${SETUP}&e=invalid-input`), req.url), 303);
  const seat = await requireClientPerson();
  const q = req.nextUrl.searchParams;
  const setup = await setupOf(seat, seat.client);
  const typed = setup.ok ? setup.value.links
    .find((l) => l.platform === platform)?.url : undefined;
  const r = await k.connect.complete({ client: seat.client,
    platform, session: seat.session, state: q.get("state") ?? "",
    ...(q.get("code") ? { code: q.get("code")! } : {}),
    ...(q.get("error") ? { error: q.get("error")! } : {}),
    ...(typed ? { typed } : {}) });
  // Google Ads: the client now says which account and what to say
  const to = !r.ok ? `${SETUP}&e=${r.code}` : platform === "google-ads"
    ? "/client/connect/google-ads-account" : `${SETUP}&r=ok`;
  const out = NextResponse.redirect(new URL(withBase(to), req.url), 303);
  out.cookies.delete({ name: CONNECT_COOKIE,
    path: cookiePath("/client/connect") });
  return out;
}
