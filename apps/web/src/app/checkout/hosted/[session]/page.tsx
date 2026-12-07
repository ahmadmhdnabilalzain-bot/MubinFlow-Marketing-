import { notFound } from "next/navigation";
import { Button } from "../../../../components/ui/button";
import { Card, Frame } from "../../../../components/signup/frame";
import { signupWorld } from "../../../../server/signup";
import { settle } from "./actions";

export const metadata = { title: "Payment page (scripted)" };

/** The scripted provider's own page, standing in for the hosted
 * payment page of a real provider. It takes no card. */
export default async function Hosted({ params }:
  { params: Promise<{ session: string }> }) {
  const { session } = await params;
  const w = await signupWorld();
  const p = w.pay.pending.get(session);
  if (!p) notFound();
  return <Frame title="Payment page"
    lead="Scripted provider: no card is taken here.">
    <Card><p>Amount: <b>{w.showAed(p.amount)}</b></p>
      <form action={settle} className="mt-3 flex gap-2">
        <input type="hidden" name="session" value={session} />
        <Button name="result" value="paid">Pay</Button>
        <Button name="result" value="failed" variant="outline">
          Fail the payment</Button>
      </form></Card>
  </Frame>;
}
