// What the jobs record and a person needs to see: the job process, the
// clients it waits on, orders closed after silence, moved first days and
// lessons due to be retired.
import { getLocale } from "next-intl/server";
import { retireLessonAct } from "../../app/owner/health/actions";
import { l, say, type L, type Lang } from "../../owner/model";
import { dateTime } from "../../lib/format";
import type { Notes } from "../../server/data/owner-notes";
import { Submit } from "../client/submit";
import { Card } from "../app";

const W = {
  processes: l("Job process", "عملية المهام"),
  lost: l("Not heard from", "لا إشارة منها"),
  clients: l("Clients the jobs wait on", "عملاء تنتظرهم المهام"),
  closed: l("Orders closed after silence",
    "طلبات أُغلقت بعد الصمت"),
  moved: l("First publishing days moved", "أيام نشر أولى تأجلت"),
  lessons: l("Lessons due to be retired", "دروس حان وقت إيقافها"),
  retire: l("Retire", "إيقاف"), none: l("None.", "لا شيء."),
};

function Section({ title, rows, lang, id }: { title: L; lang: Lang;
  id: string; rows: { key: string; line: string;
    act?: React.ReactNode }[] }) {
  return <section className="grid gap-2" data-testid={`notes-${id}`}>
    <h2 className="app-t-h2">{say(title, lang)}</h2>
    {rows.length === 0 ? <p className="app-t-body">{say(W.none, lang)}</p>
      : rows.map((r) => <Card key={r.key} className={
        "flex flex-wrap items-center justify-between gap-3"}>
        <p className="app-t-body m-0 break-words" dir="auto">{r.line}</p>
        {r.act}</Card>)}
  </section>;
}

export async function ServiceNotes({ notes }: { notes: Notes }) {
  const lang: Lang = (await getLocale()) === "ar" ? "ar" : "en";
  const at = (s: string) => dateTime(lang, s);
  return <div className="mt-10 grid gap-8">
    <Section id="process" title={W.processes} lang={lang}
      rows={notes.processes.map((p) => ({ key: p.owner,
        line: `${p.owner} · ${p.lost ? say(W.lost, lang) : p.state} · `
          + at(p.at) }))} />
    <Section id="clients" title={W.clients} lang={lang}
      rows={notes.clients.map((c) => ({ key: c.client,
        line: `${c.client} · ${c.why || c.state} · ${at(c.at)}` }))} />
    <Section id="closed" title={W.closed} lang={lang}
      rows={notes.closed.map((c) => ({ key: `${c.client}/${c.order}`,
        line: `${c.client} · ${c.order} · ${c.why} · ${at(c.at)}` }))} />
    <Section id="moved" title={W.moved} lang={lang}
      rows={notes.moved.map((m) => ({ key: `${m.client}/${m.order}`,
        line: `${m.client} · ${m.order} · ${m.day} · ${m.why}` }))} />
    <Section id="lessons" title={W.lessons} lang={lang}
      rows={notes.lessons.map((r) => ({ key: `${r.client}/${r.id}`,
        line: `${r.client} · ${r.rule} · ${r.why}`,
        act: <form action={retireLessonAct}>
          <input type="hidden" name="client" value={r.client} />
          <input type="hidden" name="id" value={r.id} />
          <Submit variant="secondary">{say(W.retire, lang)}</Submit>
        </form> }))} />
  </div>;
}
