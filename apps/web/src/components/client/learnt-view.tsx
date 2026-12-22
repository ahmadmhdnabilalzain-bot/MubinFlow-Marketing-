// The list itself: wishes with the date they were said and a way to
// remove one; facts with a way to say they are right. Phone first.
import { Badge, Button, Card } from "../app";
import { appLine } from "../../lib/app-lines";
import { day as dayLabel } from "../../lib/format";
import type { Fact, Wish } from "@payroll/marketing-worker-service";

type L = "en" | "ar";
type Send = (f: FormData) => Promise<void>;
const w = (l: L, k: string, v: Record<string, string> = {}) =>
  appLine("social", `learnt.${k}`, l, v);

function Act({ id, action, label, quiet }: { id: string; action: Send;
  label: string; quiet?: boolean }) {
  return <form action={action}><input type="hidden" name="id" value={id} />
    <Button type="submit" variant={quiet ? "secondary" : "primary"}>
      {label}</Button></form>;
}

function Line({ row, l, children }: { row: Wish | Fact; l: L;
  children: React.ReactNode }) {
  return <Card className="grid gap-2" data-testid="learnt-line">
    <p dir="auto" className="app-t-body font-medium">{row.say}</p>
    <p dir="auto" className="app-t-small">{w(l, "said", {
      day: dayLabel(l, row.at.slice(0, 10)), words: row.words })}</p>
    <div className="flex flex-wrap gap-2">{children}</div></Card>;
}

export function LearntView({ learnt, l, remove, confirm }: {
  learnt: { wishes: Wish[]; facts: Fact[] }; l: L; remove: Send;
  confirm: Send }) {
  const { wishes, facts } = learnt;
  return <main data-testid="learnt" className={"app-scope mx-auto grid "
    + "max-w-3xl gap-4 px-4 pb-24 pt-6 md:px-8"}>
    <h1 className="app-t-h1">{w(l, "title")}</h1>
    <p className="app-t-lead">{w(l, "lead")}</p>
    {wishes.length + facts.length === 0
      ? <p data-testid="empty">{w(l, "empty")}</p> : null}
    {wishes.map((x) => <Line key={x.id} row={x} l={l}>
      <Act id={x.id} action={remove} label={w(l, "remove")} quiet /></Line>)}
    {facts.length ? <h2 className="app-t-h2">{w(l, "facts")}</h2> : null}
    {facts.map((x) => <Line key={x.id} row={x} l={l}>
      {x.confirmed ? <Badge tone="ok">{w(l, "confirmed")}</Badge>
        : <Act id={x.id} action={confirm} label={w(l, "right")} />}
      <Act id={x.id} action={remove} label={w(l, "remove")} quiet /></Line>)}
  </main>;
}
