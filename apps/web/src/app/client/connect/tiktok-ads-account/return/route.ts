// TikTok sent the client back, with a code or without one: the link is
// made for reading only, or the page says it was not.
import { NextResponse, type NextRequest } from "next/server";
import { cookiePath, withBase } from "../../../../../lib/base-path";
import { kit } from "../../../../../server/host";
import { mayConnect } from "../../../../../server/paid-connect";
import { requireClientPerson } from "../../../../../server/seat";

const PAGE = "/client/connect/tiktok-ads-account";
const COOKIE = "mf_ads_account";

export async function GET(req: NextRequest) {
  const seat = await requireClientPerson();
  const q = req.nextUrl.searchParams;
  const code = q.get("auth_code") ?? q.get("code");
  const typed = req.cookies.get(COOKIE)?.value;
  let to = PAGE; // not paid: nothing is exchanged, the page says why
  if (await mayConnect(seat, undefined, "tiktok-ads")) {
    const { connect } = await kit();
    const r = await connect.complete({ client: seat.client,
      platform: "tiktok-ads", session: seat.session,
      state: q.get("state") ?? "", ...(code ? { code } : {}),
      ...(typed ? { typed } : {}) });
    to = `${PAGE}?${r.ok ? "r=ok" : `e=${r.code}`}`;
  }
  const out = NextResponse.redirect(new URL(withBase(to), req.url), 303);
  out.cookies.delete({ name: COOKIE,
    path: cookiePath("/client/connect") });
  return out;
}
