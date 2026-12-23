// The public address a client site's form posts to when the site is
// hosted elsewhere (host-prod form-receiver). No sign-in: a visitor of
// the client's site sends it. Without the production host there is no
// receiver, and the visitor is told the send failed.
import { formDoor } from "../../../../server/form-door";

export const dynamic = "force-dynamic";

type At = { params: Promise<{ site: string; form: string }> };

const at = async (req: Request, { params }: At) => {
  const p = await params;
  return formDoor(req, p.site, p.form);
};

export const GET = at;
export const POST = at;
