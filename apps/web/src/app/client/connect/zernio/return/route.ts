// The client came back from the ads connect on Zernio's own page: the
// account they linked is marked as an ads account (`ads: true`), but
// only when the profile is the client's own for one of their ads
// orders, so that the ads order's accounts door sees it. Nothing else
// is read or kept here, and no password is ever in this address.
import { NextResponse, type NextRequest } from "next/server";
import { withBase } from "../../../../../lib/base-path";
import { kit } from "../../../../../server/host";
import { mayConnect } from "../../../../../server/paid-connect";
import { requireClientPerson } from "../../../../../server/seat";
import { loadServer } from "../../../../../server/load";

const DOOR = "../../../../packages/host-prod/src/ads-accounts.ts";
type Door = { adsAccountsOver(h: unknown): Promise<{ off: string } | {
  returned(c: string, r: { profileId: string; accountId: string },
    may: (order: string) => Promise<boolean>): Promise<boolean> }> };

const SETUP = "/client/setup?step=platforms";
const pick = (q: URLSearchParams, ...names: string[]) =>
  names.map((n) => q.get(n)).find((v) => v) ?? "";

export async function GET(req: NextRequest) {
  const seat = await requireClientPerson();
  const q = req.nextUrl.searchParams;
  const profileId = pick(q, "profileId", "profile_id");
  const accountId = pick(q, "accountId", "account_id");
  let ok = false;
  let waits = false;
  const paid = async (order: string) => {
    const yes = await mayConnect(seat, "ads", order);
    waits ||= !yes;
    return yes;
  };
  const prod = (await kit()).prod;
  if (prod && profileId && accountId && !q.get("error")) {
    try {
      const door = await (await loadServer<Door>(DOOR))
        .adsAccountsOver(prod);
      ok = !("off" in door)
        && await door.returned(seat.client, { profileId, accountId },
          paid);
    } catch { ok = false; }
  }
  const to = ok ? `${SETUP}&r=ok`
    : `${SETUP}&${waits ? "w=pay" : "e=invalid-input"}`;
  return NextResponse.redirect(new URL(withBase(to), req.url), 303);
}
