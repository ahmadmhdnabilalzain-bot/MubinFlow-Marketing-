// /api/v1/**: the client API, for the web app and a mobile app alike.
import { handleApi } from "../../../../server/api-v1";

type Ctx = { params: Promise<{ path: string[] }> };
const run = async (req: Request, c: Ctx) =>
  handleApi(req, (await c.params).path);

export const GET = run;
export const POST = run;
export const DELETE = run;
export const dynamic = "force-dynamic";
