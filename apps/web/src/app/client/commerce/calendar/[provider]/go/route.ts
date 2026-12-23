// The client pressed connect: a plain link brings them here and they are
// sent to Google's or Microsoft's own sign-in.
import { NextResponse, type NextRequest } from "next/server";
import { withBase } from "../../../../../../lib/base-path";
import { commerce } from "../../../../../../server/commerce";
import { requireClientPerson } from "../../../../../../server/seat";

export async function GET(req: NextRequest,
  { params }: { params: Promise<{ provider: string }> }) {
  const seat = await requireClientPerson();
  const asked = (await params).provider;
  const got = await commerce();
  const provider = got?.m.PROVIDERS.find((p) => p === asked);
  const url = got && provider ? await got.m.calendarSignIn(got.h,
    seat.client, provider, seat.session) : null;
  return NextResponse.redirect(url
    ?? new URL(withBase("/client/commerce?cal=failed"), req.url), 303);
}
