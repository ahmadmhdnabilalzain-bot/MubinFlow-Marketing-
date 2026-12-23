// The ads we paused because comments turned: what, since when, why, and
// the account owner's button that starts them again.
import { Button } from "../../../../components/ui/button";
import { Card } from "../../../../components/ui/card";
import { liftPause } from "./actions";
import type { CauseView } from "./door";

const SM = "text-sm leading-relaxed";

export function PauseCard({ view, lang, order, plan }: {
  view: CauseView; lang: "en" | "ar"; order: string; plan: string }) {
  const w = (k: keyof CauseView["lines"]) => view.lines[k][lang];
  return <>{view.paused.map((x) => <Card key={x.alarm}
    data-testid="paused">
    <h2 className="text-lg font-semibold" dir="auto">{w("liftTitle")}</h2>
    <p className={SM} dir="auto">{w("liftSince")} {x.since}.{" "}
      {x.names[lang] ? `${w("liftWhere")}: ${x.names[lang]}.` : ""}</p>
    <p className={SM} dir="auto">{w("liftWhy")}</p>
    {x.others ? <p className={SM} dir="auto">{w("liftOther")}</p> : null}
    <form action={liftPause} className="mt-3 grid gap-2">
      <input type="hidden" name="order" value={order} />
      <input type="hidden" name="plan" value={plan} />
      <input type="hidden" name="alarm" value={x.alarm} />
      <Button type="submit">{w("liftButton")}</Button>
      <p className={`${SM} text-ink-2`} dir="auto">{w("liftNote")}</p>
    </form>
  </Card>)}</>;
}
