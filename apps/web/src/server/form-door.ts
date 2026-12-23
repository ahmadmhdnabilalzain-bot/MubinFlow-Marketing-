// What the form route asks: the production host's receiver, through the
// kit. Other hosts answer "not connected".
import { kit } from "./host";

export async function formDoor(req: Request, site: string, form: string):
  Promise<Response> {
  const k = await kit();
  return k.forms ? k.forms(req, site, form)
    : Response.json({ ok: false, code: "not-connected" }, { status: 503 });
}
