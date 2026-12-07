// The client agreed: send them to the platform's own sign-in. A plain
// link brings them here (never a form, so the page's policy on forms
// holds), and the answer is a redirect to the platform, or back to the
// set-up with the reason in the connector's own words.
import { NextResponse, type NextRequest } from "next/server";
import { platformParam } from "../../../../../lib/platforms";
import { config, kit } from "../../../../../server/host";
import { requireClientPerson } from "../../../../../server/seat";
import { setupOf } from "../../../../../server/data/mine-setup";

const SETUP = "/client/setup?step=platforms";

export async function GET(req: NextRequest,
  { params }: { params: Promise<{ platform: string }> }) {
  const platform = platformParam((await params).platform);
  const seat = await requireClientPerson();
  const setup = await setupOf(seat, seat.client);
  const typed = setup.ok ? setup.value.links
    .find((l) => l.platform === platform)?.url : undefined;
  if (!typed) return NextResponse.redirect(new URL(`${SETUP}&e=bad-input`
    + `&m=${encodeURIComponent("give the address of the account first")}`,
  req.url), 303);
  const origin = config().origin.replace(/\/+$/, "");
  const r = await (await kit()).connect.address({ client: seat.client,
    platform, session: seat.session, typed,
    redirectUri: `${origin}/client/connect/${platform}/return` });
  if (!r.ok) return NextResponse.redirect(new URL(`${SETUP}&e=${r.code}`
    + `&m=${encodeURIComponent(r.message.slice(0, 200))}`, req.url), 303);
  return NextResponse.redirect(r.url, 303);
}
