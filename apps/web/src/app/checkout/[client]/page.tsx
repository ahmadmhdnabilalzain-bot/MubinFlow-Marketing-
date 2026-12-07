import Link from "next/link";
import { notFound } from "next/navigation";
import { Button } from "../../../components/ui/button";
import {
  Card, Frame, Problem,
} from "../../../components/signup/frame";
import { signupWorld } from "../../../server/signup";
import { TIER_NAMES } from "../../../server/signup-tiers";
import { chooseTier, startPayment } from "./actions";

export const metadata = { title: "Choose and pay" };

export default async function Checkout({ params, searchParams }: {
  params: Promise<{ client: string }>;
  searchParams: Promise<Record<string, string | undefined>> }) {
  const { client } = await params;
  const q = await searchParams;
  const w = await signupWorld();
  const c = w.book.clients.get(client);
  if (!c) notFound();
  const period = [...w.book.periods.values()]
    .find((p) => p.client === client);
  const o = period ? w.orderShown(period.order) : null;
  const gate = w.spend(client);
  const notes = w.book.notices.filter((n) => n.client === client);
  return <Frame title={`Choose a tier, ${c.business}`}
    lead="Each month's work is paid on a payment page that is not ours.">
    {q.error ? <Problem message={q.error} /> : null}
    {notes.map((n, i) => <p key={i} role="status" className={
      "rounded-xl bg-wash px-4 py-3 text-sm"}>{n.text}</p>)}
    <Card><form action={chooseTier} className="flex flex-col gap-2">
      <input type="hidden" name="client" value={client} />
      {TIER_NAMES.map((t) => <button key={t} name="tier" value={t}
        className={"min-h-11 rounded-xl border border-line px-3 "
          + "text-left capitalize hover:bg-wash"}>{t}</button>)}
    </form></Card>
    {o && period ? <Card data-testid="order">
      <h2 className="text-lg font-semibold capitalize">
        {o.tier} · {period.month}</h2>
      <table className="mt-3 w-full text-sm">
        <tbody>{o.lines.map((l, i) => <tr key={i} className="border-t
          border-line"><td className="py-1.5">{l.description}</td>
        <td className="text-right">{l.quantity} × {l.unit}</td>
        <td className="text-right">{l.net}</td></tr>)}
        <tr className="border-t border-line"><td colSpan={2}>VAT {
          period.order.vat.rateBp / 100}%</td>
        <td className="text-right">{o.vat}</td></tr>
        <tr className="font-semibold"><td colSpan={2}>Total (AED)</td>
          <td className="text-right" data-testid="gross">{o.gross}</td>
        </tr></tbody></table>
      {period.state === "paid" ? <p className="mt-3" role="status">Paid.
        Your work has opened. <Link className="underline"
          href={`/invoices/${client}`}>Invoices</Link></p>
        : <form action={startPayment} className="mt-3">
          <input type="hidden" name="client" value={client} />
          <input type="hidden" name="period" value={period.id} />
          <Button type="submit">Pay on the payment page</Button></form>}
      {!gate.ok ? <p className="mt-2 text-xs text-ink-3"
        data-testid="gate">{gate.message}</p> : null}
    </Card> : null}
  </Frame>;
}
