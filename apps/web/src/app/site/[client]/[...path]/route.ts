// A client's public booking page and shop (no sign-in). The rules, the
// limits and the pages are the host's (host-prod, commerce-doors).
import { withBase } from "../../../../lib/base-path";
import { commerce } from "../../../../server/commerce";
import { clientIp } from "../../../../server/rate-limit";

type Ctx = { params: Promise<{ client: string; path: string[] }> };

async function run(req: Request, c: Ctx): Promise<Response> {
  const got = await commerce();
  if (!got) return new Response("Not found", { status: 404 });
  const { client, path } = await c.params;
  return got.m.commerceDoor(got.h)(req, client, path,
    { ip: clientIp(req.headers), base: withBase(`/site/${client}`) });
}

export const GET = run;
export const POST = run;
export const dynamic = "force-dynamic";
