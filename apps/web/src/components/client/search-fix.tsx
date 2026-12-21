// The fixes the client's own WordPress can take (LEDGER 4vy): each change
// as it is now and as it will be, then yes, no, or put them back. The
// words come from the client line store, in the client's language, so
// the Arabic shows only once its gate record passes. Nothing is written
// to the site before the yes.
import { fixSearch } from "../../app/client/search-actions";
import type { FixView } from "../../server/search-doors-node";
import { Button } from "../ui/button";
import { Card } from "../ui/card";

const SM = "text-sm leading-relaxed";
const MUTED = `${SM} text-ink-2`;

function Answer({ id, answer, label, outline }: { id: string;
  answer: string; label: string; outline?: boolean }) {
  return <form action={fixSearch}>
    <input type="hidden" name="order" value={id} />
    <input type="hidden" name="answer" value={answer} />
    <Button type="submit" className="w-full leading-relaxed"
      {...(outline ? { variant: "outline" as const } : {})}>
      {label}</Button>
  </form>;
}

export function SearchFix({ id, fix }: { id: string; fix: FixView }) {
  const w = fix.words;
  return <section className="grid gap-3" aria-label={w["title"]}>
    <h2 className="text-lg font-semibold leading-relaxed">{w["title"]}</h2>
    <p className={MUTED} dir="auto">{w["intro"]}</p>
    <p role="status" className={SM}>{
      w[`state.${fix.state}`]}</p>
    <ol className="grid gap-3">{fix.changes.map((c, n) => <li key={n}>
      <Card>
        <p className="font-medium leading-relaxed" dir="auto">{c.title}</p>
        <p className={MUTED}>{w["now"]}: <span dir="auto">{c.before}</span>
        </p>
        <p className={SM}>{w["will"]}: <span dir="auto">{c.after}</span>
        </p>
      </Card></li>)}</ol>
    {fix.left > 0 ? <p className={MUTED}>{w["left"]}</p> : null}
    {fix.canAnswer ? <div className="grid gap-2">
      <Answer id={id} answer="yes" label={w["yes"]!} />
      <Answer id={id} answer="no" label={w["no"]!} outline />
    </div> : null}
    {fix.canUndo ? <Answer id={id} answer="rollback" label={w["undo"]!}
      outline /> : null}
  </section>;
}
