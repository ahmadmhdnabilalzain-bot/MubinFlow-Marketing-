import { notFound } from "next/navigation";
import { Download } from "lucide-react";
import { DatasetView } from "../../../components/owner/dataset";
import { FIELD } from "../../../components/owner/filters";
import { Button, Card, CardHeader, EmptyState }
  from "../../../components/app";
import { datasetFor } from "../../../owner/build";
import { isSubject, NEEDS_ID, say, show, SUBJECTS, type Lang,
  type Subject } from "../../../owner/model";
import { filtersOf, queryOf } from "../../../owner/scope";
import { SUBJECT_L, UI } from "../../../owner/ui-words";
import { requireOwner } from "../../../server/owner/access";
import { loadFacts } from "../../../server/owner/facts";
import { readJobs } from "../../../server/owner/jobs";
import { screenLang, type Q } from "../../../server/owner/page";

const lab = "app-t-label min-w-0";
const first = (v: string | string[] | undefined) =>
  (Array.isArray(v) ? v[0] : v) ?? "";

export default async function Reports({ searchParams }:
  { searchParams: Promise<Q> }) {
  const seat = await requireOwner();
  const q = await searchParams;
  const screen = await screenLang();
  const lang: Lang = first(q.lang) === "ar" ? "ar"
    : first(q.lang) === "en" ? "en" : screen;
  const s = first(q.subject);
  const subject: Subject = isSubject(s) ? s : "overview";
  const f = filtersOf(q);
  const facts = await loadFacts(seat);
  if (!facts.ok) notFound();
  const d = NEEDS_ID.includes(subject) && !f.id ? null
    : datasetFor(facts.value, subject, f);
  const w = (x: { en: string; ar: string }) => say(x, screen);
  const qs = `subject=${subject}&${queryOf(f)}&lang=${lang}`;
  const jobs = readJobs();
  return <div className="app-rise grid grid-cols-[minmax(0,1fr)] gap-8">
    <h1 className="app-t-h1">{w({ en: "Reports", ar: "التقارير" })}</h1>
    <Card><form method="get" action="/owner/reports"
      className="grid items-end gap-3 sm:grid-cols-2 lg:grid-cols-4"
      data-testid="report-form">
      <label className={lab}>{w(UI.subject)}
        <select name="subject" defaultValue={subject} className={FIELD}>
          {SUBJECTS.map((x) => <option key={x} value={x}>
            {say(SUBJECT_L[x], screen)}</option>)}</select></label>
      <label className={lab}>{w(UI.language)}
        <select name="lang" defaultValue={lang} className={FIELD}>
          <option value="en">{w(UI.english)}</option>
          <option value="ar">{w(UI.arabic)}</option></select></label>
      <label className={lab}>{w(UI.from)}
        <input type="date" name="from" defaultValue={f.from ?? ""}
          className={FIELD} /></label>
      <label className={lab}>{w(UI.to)}
        <input type="date" name="to" defaultValue={f.to ?? ""}
          className={FIELD} /></label>
      <label className={lab}>{w(UI.client)}
        <select name="client" defaultValue={f.client ?? ""}
          className={FIELD}>
          <option value="">{w(UI.all)}</option>
          {facts.value.clients.map((c) => <option key={c.client}
            value={c.client}>{c.nameEn}</option>)}</select></label>
      <label className={lab}>{w(UI.agent)}
        <select name="agent" defaultValue={f.agent ?? ""}
          className={FIELD}>
          <option value="">{w(UI.all)}</option>
          {facts.value.agents.map((a) => <option key={a} value={a}>{a}
          </option>)}</select></label>
      <label className={lab}>{w(UI.idLabel)}
        <input name="id" defaultValue={f.id ?? ""} className={FIELD}
          maxLength={100} /></label>
      <Button type="submit">{w(UI.preview)}</Button>
    </form></Card>
    <section><CardHeader level={2} title={w(UI.download)} />
      <div className="flex flex-wrap gap-2" data-testid="downloads">
        {(["pdf", "xlsx", "csv"] as const).map((fmt) => <Button key={fmt}
          asChild variant="secondary"><a
            href={`/owner/reports/file?${qs}&format=${fmt}`}
            data-format={fmt}>
            <Download size={16} strokeWidth={1.25} aria-hidden />
            {fmt === "xlsx" ? "Excel (XLSX)" : fmt.toUpperCase()}</a>
        </Button>)}
      </div></section>
    <section><CardHeader level={2} title={w(UI.schedule)}
      hint={w(UI.scheduleLead)} />
    <Card><form method="post" action="/owner/reports/schedule"
      className="flex flex-wrap items-end gap-3" data-testid="schedule">
      <input type="hidden" name="subject" value={subject} />
      <input type="hidden" name="lang" value={lang} />
      {Object.entries(f).map(([k, v]) => <input key={k} type="hidden"
        name={k} value={v} />)}
      <label className={lab}>{w(UI.format)}
        <select name="format" className={FIELD}><option value="pdf">PDF
        </option><option value="xlsx">XLSX</option><option value="csv">
          CSV</option></select></label>
      <label className={lab}>{w(UI.cadence)}
        <select name="cadence" defaultValue="weekly" className={FIELD}>
          <option value="daily">{w(UI.daily)}</option>
          <option value="weekly">{w(UI.weekly)}</option>
          <option value="monthly">{w(UI.monthly)}</option></select></label>
      <Button type="submit" variant="secondary">{w(UI.schedule)}</Button>
      {first(q.queued) ? <p role="status" className="app-t-small text-app-ok">
        {w(UI.queuedNote)}</p> : null}
    </form></Card></section>
    <section><CardHeader level={2} title={w(UI.queuedJobs)} />
      {jobs.length === 0 ? <EmptyState title={w(UI.noJobs)} />
        : <ul className="grid gap-2" data-testid="jobs">
          {jobs.map((j) => <li key={j.id}><Card className="app-t-small p-3">
            {say(SUBJECT_L[j.subject], screen)} · {j.format.toUpperCase()}
            {" · "}{j.lang} · {w(UI[j.cadence])} · {w(UI.queued)} ·{" "}
            {show(screen, "date", j.createdAt)}</Card></li>)}</ul>}
    </section>
    <section><CardHeader level={2} title={w(UI.preview)} />
      <div dir={lang === "ar" ? "rtl" : "ltr"} lang={lang}
        data-testid="preview">
        {d ? <><h2 className="app-t-h2">{say(d.title, lang)}</h2>
          <p className="app-t-lead mb-4">{say(d.lead, lang)}</p>
          <DatasetView d={d} lang={lang} /></>
          : <EmptyState title={w(UI.idNeeded)} />}
      </div></section>
  </div>;
}
