// The client agreed: send them to the platform's own sign-in. A plain
// link brings them here (never a form, so the page's policy on forms
// holds), and the answer is a redirect to the platform, or back to the
// set-up with the reason in the connector's own words.
import { NextResponse, type NextRequest } from "next/server";
import { cookiePath, withBase } from "../../../../../lib/base-path";
import { platformParam, signsAlone } from "../../../../../lib/platforms";
import { config, kit } from "../../../../../server/host";
import {
  CONNECT_COOKIE, requireClientPerson,
} from "../../../../../server/seat";
import { mayConnect } from "../../../../../server/paid-connect";
import { setupOf } from "../../../../../server/data/mine-setup";

const SETUP = "/client/setup?step=platforms";

export async function GET(req: NextRequest,
  { params }: { params: Promise<{ id: string }> }) {
  const platform = platformParam((await params).id);
  const seat = await requireClientPerson();
  // not paid: the platform's page says it comes after payment
  if (!await mayConnect(seat, undefined, platform)) {
    return NextResponse.redirect(new URL(
      withBase(`/client/connect/${platform}`), req.url), 303);
  }
  const setup = await setupOf(seat, seat.client);
  const typed = setup.ok ? setup.value.links
    .find((l) => l.platform === platform)?.url : undefined;
  const to = (path: string) => NextResponse.redirect(
    new URL(withBase(path), req.url), 303);
  if (!setup.ok) return to(`${SETUP}&e=${setup.code}`);
  if (!typed && !signsAlone(platform)) return to(`${SETUP}&e=bad-input`);
  const origin = config().origin.replace(/\/+$/, "");
  const k = await kit();
  const r = await k.connect.address({ client: seat.client,
    platform, session: seat.session, ...(typed ? { typed } : {}),
    redirectUri: origin + withBase(`/client/connect/`
      + `${k.connect.returnId(platform)}/return`) });
  if (!r.ok) return to(`${SETUP}&e=${r.code}`);
  // two platforms may share one return address (Meta's): which one
  // this sign-in is for is kept in this browser until it returns
  const out = NextResponse.redirect(r.url, 303);
  out.cookies.set(CONNECT_COOKIE, platform, { httpOnly: true,
    sameSite: "lax", secure: process.env.NODE_ENV === "production",
    path: cookiePath("/client/connect"), maxAge: 600 });
  return out;
}
