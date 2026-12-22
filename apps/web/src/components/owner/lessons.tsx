// The lessons clients' comments taught the app that still need code
// (LEDGER 4zh), the most repeated first. The judges read them already.
import { Badge, Card } from "../app";
import type { AppLesson } from "@payroll/marketing-worker-service";

export function Lessons({ rows }: { rows: AppLesson[] }) {
  return <section className="mt-10 grid gap-3" data-testid="lessons">
    <h2 className="app-t-h2">Lessons that still need code</h2>
    <p className="app-t-small">Each came from a client&apos;s comment. The
      judges read them now; a fix in code closes one.</p>
    {rows.length === 0 ? <p className="app-t-body">None open.</p> : null}
    {rows.map((r) => <Card key={r.lesson.id} className="grid gap-1">
      <p className="app-t-body font-medium">{r.lesson.rule}</p>
      <p className="app-t-small">Missed by: {r.judge}. {r.missed}</p>
      <p className="flex flex-wrap gap-2"><Badge>{r.service}</Badge>
        <Badge tone={r.lesson.repeats ? "mark" : "neutral"}>
          Seen {r.lesson.repeats + 1} time(s), {r.clients.length} client(s)
        </Badge></p></Card>)}
  </section>;
}
