// Said while whether a person is signed in cannot be read: 503, their
// session untouched and nothing of theirs shown. It asks again by
// itself and goes back to what was asked for once it can tell.
import { getLocale, getTranslations } from "next-intl/server";
import { NextResponse, type NextRequest } from "next/server";
import { withBase } from "../../lib/base-path";
import { currentSeat, SeatUnreadable } from "../../server/seat";

export const dynamic = "force-dynamic";

const BACK = /^\/client(\/[\w\-./?=&%:+]*)?$/;
/** A path that climbs out of the client's pages, spelt either way. */
const CLIMBS = /(\/|^)(\.|%2e){2}(\/|\?|$)/i;
const AGAIN_SECONDS = 15;

const safe = (text: string) => text.replace(/[&<>"]/g, (c) =>
  `&#${c.charCodeAt(0)};`);

export async function GET(req: NextRequest) {
  const asked = req.nextUrl.searchParams.get("to") ?? "";
  const to = BACK.test(asked) && !CLIMBS.test(asked) ? asked
    : "/client";
  try {
    const seat = await currentSeat();
    return new NextResponse(null, { status: 303,
      headers: { location: withBase(seat ? to : "/sign-in") } });
  } catch (e) {
    if (!(e instanceof SeatUnreadable)) throw e;
  }
  const locale = await getLocale();
  const line = (await getTranslations("states.away"))("line");
  const dir = locale === "ar" ? "rtl" : "ltr";
  return new NextResponse(`<!doctype html><html lang="${safe(locale)}" `
    + `dir="${dir}"><meta charset="utf-8"><meta name="viewport" `
    + `content="width=device-width,initial-scale=1">`
    + `<meta http-equiv="refresh" content="${AGAIN_SECONDS}">`
    + `<title>MubinFlow</title><body><p role="status">${safe(line)}</p>`,
  { status: 503, headers: {
    "content-type": "text/html; charset=utf-8",
    "retry-after": String(AGAIN_SECONDS),
    "cache-control": "private, no-store" } });
}
