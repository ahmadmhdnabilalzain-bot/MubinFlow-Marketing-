// The client agreed: send them to the platform's own sign-in. A plain
// link brings them here (never a form, so the page's policy on forms
// holds), and the answer is a redirect to the platform, or back to the
// set-up with the reason in the connector's own words.
import { NextResponse, type NextRequest } from "next/server";
import { cookiePath, withBase } from "../../../../../lib/base-path";
import { platformParam } from "../../../../../lib/platforms";
import { config, kit } from "../../../../../server/host";
import {
  CONNECT_COOKIE, requireClientPerson,
} from "../../../../../server/seat";
import { setupOf } from "../../../../../server/data/mine-setup";

const SETUP = "/client/setup?step=platforms";

export async function GET(req: NextRequest,
  { params }: { params: Promise<{ id: string }> }) {
  const platform = platformParam((await params).id);
  const seat = await requireClientPerson();
  const setup = await setupOf(seat, seat.client);
  const typed = setup.ok ? setup.value.links
    .find((l) => l.platform === platform)?.url : undefined;
  const to = (path: string) => NextResponse.redirect(
    new URL(withBase(path), req.url), 303);
  if (!typed) return to(`${SETUP}&e=bad-input&m=${encodeURIComponent(
    "give the address of the account first")}`);
  const origin = config().origin.replace(/\/+$/, "");
  const k = await kit();
  const r = await k.connect.address({ client: seat.client,
    platform, session: seat.session, typed,
    redirectUri: origin + withBase(`/client/connect/`
      + `${k.connect.returnId(platform)}/return`) });
  if (!r.ok) return to(`${SETUP}&e=${r.code}&m=${encodeURIComponent(
    r.message.slice(0, 200))}`);
  // two platforms may share one return address (Meta's): which one
  // this sign-in is for is kept in this browser until it returns
  const out = NextResponse.redirect(r.url, 303);
  out.cookies.set(CONNECT_COOKIE, platform, { httpOnly: true,
    sameSite: "lax", secure: process.env.NODE_ENV === "production",
    path: cookiePath("/client/connect"), maxAge: 600 });
  return out;
}
