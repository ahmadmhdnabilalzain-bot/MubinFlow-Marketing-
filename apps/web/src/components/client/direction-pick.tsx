// The three campaign ideas, before anything is designed (LEDGER 4zh):
// tap one, or say what you would rather. Once chosen it stays in view.
import { Badge, Button, Card, Textarea } from "../app";
import { WordGuard } from "./word-guard";
import { appLine } from "../../lib/app-lines";
import type { Month } from "../../server/social-view";

type L = "en" | "ar";
const w = (l: L, k: string) => appLine("social", `direction.${k}`, l);

export function DirectionPick({ d, order, l, pick }: {
  d: NonNullable<Month["direction"]>; order: string; l: L;
  pick: (f: FormData) => Promise<void> }) {
  const hidden = <input type="hidden" name="order" value={order} />;
  if (d.chosen) return <Card id="direction" className="grid gap-1"
    data-testid="direction-chosen">
    <h2 className="app-t-label">{w(l, "chosen")}</h2>
    <p dir="auto" className="app-t-body">{d.chosen}</p></Card>;
  return <section id="direction" className="grid gap-3"
    data-testid="direction">
    <h2 className="app-t-h2">{w(l, "title")}</h2>
    <p className="app-t-lead">{w(l, "lead")}</p>
    {d.options.map((o, i) => <Card key={i} className="grid gap-2">
      {i === d.pick ? <p><Badge tone="mark">{w(l, "pick")}</Badge></p>
        : null}
      <p dir="auto" className="app-t-body font-medium">{o.say}</p>
      <p dir="auto" className="app-t-small">{o.why}</p>
      <form action={pick}>{hidden}
        <input type="hidden" name="pick" value={i + 1} />
        <Button type="submit" block data-testid="pick-idea"
          variant={i === d.pick ? "primary" : "secondary"}>
          {w(l, "choose")}</Button></form></Card>)}
    <form action={pick} className="grid gap-2">{hidden}
      <label htmlFor="other-idea" className="app-t-label">
        {w(l, "other")}</label>
<<<<<<< HEAD
      <Textarea id="other-idea" name="text" dir="auto" required
        maxLength={300} />
||||||| merged common ancestors
      <Textarea id="other-idea" name="text" dir="auto" required />
=======
      <WordGuard>
        <Textarea id="other-idea" name="text" dir="auto" required />
      </WordGuard>
>>>>>>> origin/claude/w-fourth-join
      <Button type="submit" variant="secondary" block
        data-testid="other-idea">{w(l, "send")}</Button></form>
  </section>;
}
