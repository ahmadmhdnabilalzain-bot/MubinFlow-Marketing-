import { signupWorld } from "../../../../server/signup";

/** One invoice as a PDF, only for the client it belongs to. */
export async function GET(_: Request, { params }: {
  params: Promise<{ client: string; number: string }> }) {
  const { client, number } = await params;
  const w = await signupWorld();
  const inv = w.book.invoices.get(number);
  const bytes = inv && inv.client === client ? w.pdf(number) : null;
  if (!bytes) return new Response("Not found", { status: 404 });
  return new Response(bytes as BodyInit, { headers: {
    "content-type": "application/pdf",
    "content-disposition": `inline; filename="${number}.pdf"` } });
}
