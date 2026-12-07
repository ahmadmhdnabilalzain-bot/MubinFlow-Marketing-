import Link from "next/link";
import { notFound } from "next/navigation";
import { Card, Frame } from "../../../components/signup/frame";
import { signupWorld } from "../../../server/signup";

export const metadata = { title: "Invoices" };

export default async function Invoices({ params }:
  { params: Promise<{ client: string }> }) {
  const { client } = await params;
  const w = await signupWorld();
  if (!w.book.clients.has(client)) notFound();
  const mine = [...w.book.invoices.values()]
    .filter((i) => i.client === client);
  const gate = w.spend(client);
  return <Frame title="Invoices"
    lead={gate.ok ? "This month is paid and your work is open."
      : gate.message}>
    <Card>{mine.length === 0 ? <p>No invoice yet.</p>
      : <ul className="flex flex-col gap-2">{mine.map((i) =>
        <li key={i.number} className="flex justify-between text-sm">
          <span>{i.number} · {i.issuedOn}</span>
          <span>{w.showAed(i.gross)} ·{" "}
            <Link className="underline" prefetch={false}
              href={`/invoices/${client}/${i.number}`}>PDF</Link>
          </span></li>)}</ul>}</Card>
  </Frame>;
}
