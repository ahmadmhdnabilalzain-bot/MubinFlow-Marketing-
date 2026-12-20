import { paymentsOn } from "../../../../server/flags";
import { seatOrNull } from "../../../../server/signup-seat";
import { signupWorld } from "../../../../server/signup";

/** One invoice as a PDF: 401 with no session, 404 for another
 * client's (or none), never a hint that it exists. */
export async function GET(_: Request, { params }: {
  params: Promise<{ client: string; number: string }> }) {
  if (!paymentsOn()) return new Response("Not found", { status: 404 });
  const { client, number } = await params;
  const { why } = await seatOrNull(client);
  if (why === "none") return new Response("Sign in", { status: 401 });
  if (why === "other") return new Response("Not found", { status: 404 });
  const w = await signupWorld();
  const bytes = await w.pdf(client, number);
  if (!bytes) return new Response("Not found", { status: 404 });
  return new Response(bytes as BodyInit, { headers: {
    "content-type": "application/pdf",
    "content-disposition": `inline; filename="${number}.pdf"` } });
}
