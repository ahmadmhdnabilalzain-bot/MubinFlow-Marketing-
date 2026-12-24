// The way to sign-in from a chat whose session died (LEDGER 5bz): the
// chat asked for is kept in a cookie, which only a route may set.
import { NextResponse, type NextRequest } from "next/server";
import { cookiePath, withBase } from "../../lib/base-path";

const CHAT = /^\/client\/(chat|job\/)[\w\-./?=&%:]*$/;

export function GET(req: NextRequest) {
  const to = req.nextUrl.searchParams.get("to") ?? "";
  const res = new NextResponse(null, { status: 303,
    headers: { location: withBase("/sign-in") } });
  if (CHAT.test(to)) {
    res.cookies.set("mf_back", to,
      { path: cookiePath(), sameSite: "lax", maxAge: 60 * 60 * 24 });
  }
  return res;
}
