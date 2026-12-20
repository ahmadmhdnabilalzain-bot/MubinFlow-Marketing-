import { paymentsOn } from "../../../../server/flags";
import { signupWorld } from "../../../../server/signup";

/** The provider's call-back. The raw body is read as text, never
 * parsed first: the signature covers the exact bytes. 200 for an
 * event handled or not ours, 400 for one that is not signed. */
export async function POST(req: Request) {
  if (!paymentsOn()) return new Response("Not found", { status: 404 });
  const w = await signupWorld();
  const body = await req.text();
  const sig = req.headers.get("stripe-signature")
    ?? req.headers.get("x-signature") ?? "";
  const r = await w.callback(body, sig);
  if (r.ok || r.code === "not-for-us") {
    return Response.json({ received: true });
  }
  return Response.json({ received: false, code: r.code }, { status: 400 });
}
