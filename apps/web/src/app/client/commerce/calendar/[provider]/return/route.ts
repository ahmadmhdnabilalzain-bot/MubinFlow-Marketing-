// The provider sent the client back with a code, or a refusal: the host
// exchanges it and keeps the sign-in sealed, or says it did not.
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
  const q = req.nextUrl.searchParams;
  const code = q.get("code");
  const ok = !!got && !!provider && await got.m.calendarComplete(got.h,
    seat.client, provider, seat.session,
    { state: q.get("state") ?? "", ...(code ? { code } : {}) });
  return NextResponse.redirect(new URL(withBase(
    `/client/commerce?cal=${ok ? "done" : "failed"}`), req.url), 303);
}
