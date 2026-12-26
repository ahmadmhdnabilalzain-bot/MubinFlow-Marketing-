// The client agreed: send them to TikTok's advertising sign-in, and
// keep in this browser which account they named until they return.
import { NextResponse, type NextRequest } from "next/server";
import { cookiePath, withBase } from "../../../../../lib/base-path";
import { config, kit } from "../../../../../server/host";
import { mayConnect } from "../../../../../server/paid-connect";
import { requireClientPerson } from "../../../../../server/seat";

const PAGE = "/client/connect/tiktok-ads-account";
const COOKIE = "mf_ads_account";

export async function GET(req: NextRequest) {
  const seat = await requireClientPerson();
  const typed = req.nextUrl.searchParams.get("advertiser")?.trim() ?? "";
  if (!await mayConnect(seat, undefined, "tiktok-ads")) {
    return NextResponse.redirect(new URL(withBase(PAGE), req.url), 303);
  }
  const origin = config().origin.replace(/\/+$/, "");
  const { connect } = await kit();
  const r = await connect.address({ client: seat.client,
    platform: "tiktok-ads", session: seat.session, typed,
    redirectUri: origin + withBase(`${PAGE}/return`) });
  if (!r.ok) return NextResponse.redirect(
    new URL(withBase(`${PAGE}?e=${r.code}`), req.url), 303);
  const out = NextResponse.redirect(r.url, 303);
  out.cookies.set(COOKIE, typed, { httpOnly: true, sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: cookiePath("/client/connect"), maxAge: 600 });
  return out;
}
