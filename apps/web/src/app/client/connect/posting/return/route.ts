// The client came back from a posting link the scheduler sent them
// (Zernio's own page). The account is already linked there and the
// next tick reads it, so nothing is read or kept here: the set-up only
// says it was kept, or that it waits for payment.
import { NextResponse, type NextRequest } from "next/server";
import { withBase } from "../../../../../lib/base-path";
import { mayConnect } from "../../../../../server/paid-connect";
import { requireClientPerson } from "../../../../../server/seat";

const SETUP = "/client/setup?step=platforms";

export async function GET(req: NextRequest) {
  const paid = await mayConnect(await requireClientPerson(), "posts");
  const why = !paid ? "w=pay"
    : req.nextUrl.searchParams.get("error") ? "e=invalid-input" : "r=ok";
  return NextResponse.redirect(new URL(withBase(`${SETUP}&${why}`),
    req.url), 303);
}
