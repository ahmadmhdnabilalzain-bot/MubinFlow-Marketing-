import { notFound } from "next/navigation";
import { DatasetView } from "../../../components/owner/dataset";
import { Card, SectionTitle } from "../../../components/ui/card";
import { datasetFor } from "../../../owner/build";
import { isSubject, NEEDS_ID, say, show, SUBJECTS, type Lang,
  type Subject } from "../../../owner/model";
import { filtersOf, queryOf } from "../../../owner/scope";
import { SUBJECT_L, UI } from "../../../owner/ui-words";
import { requireOwner } from "../../../server/owner/access";
import { loadFacts } from "../../../server/owner/facts";
import { readJobs } from "../../../server/owner/jobs";
import { screenLang, type Q } from "../../../server/owner/page";

const box = "mt-1 block min-h-10 w-full rounded-xl border border-line "
  + "bg-card px-3 text-sm";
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
  const link = "inline-flex min-h-10 items-center rounded-xl border "
    + "border-line px-4 text-sm font-medium hover:bg-wash";
  return <div className="rise">
    <h1 className="text-2xl font-semibold tracking-tight">
      {w({ en: "Reports", ar: "التقارير" })}</h1>
    <Card className="mt-6"><form method="get" action="/owner/reports"
      className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
      data-testid="report-form">
      <label className="text-xs text-ink-3">{w(UI.subject)}
        <select name="subject" defaultValue={subject} className={box}>
          {SUBJECTS.map((x) => <option key={x} value={x}>
            {say(SUBJECT_L[x], screen)}</option>)}</select></label>
      <label className="text-xs text-ink-3">{w(UI.language)}
        <select name="lang" defaultValue={lang} className={box}>
          <option value="en">{w(UI.english)}</option>
          <option value="ar">{w(UI.arabic)}</option></select></label>
      <label className="text-xs text-ink-3">{w(UI.from)}
        <input type="date" name="from" defaultValue={f.from ?? ""}
          className={box} /></label>
      <label className="text-xs text-ink-3">{w(UI.to)}
        <input type="date" name="to" defaultValue={f.to ?? ""}
          className={box} /></label>
      <label className="text-xs text-ink-3">{w(UI.client)}
        <select name="client" defaultValue={f.client ?? ""} className={box}>
          <option value="">{w(UI.all)}</option>
          {facts.value.clients.map((c) => <option key={c.client}
            value={c.client}>{c.nameEn}</option>)}</select></label>
      <label className="text-xs text-ink-3">{w(UI.agent)}
        <select name="agent" defaultValue={f.agent ?? ""} className={box}>
          <option value="">{w(UI.all)}</option>
          {facts.value.agents.map((a) => <option key={a} value={a}>{a}
          </option>)}</select></label>
      <label className="text-xs text-ink-3">{w(UI.idLabel)}
        <input name="id" defaultValue={f.id ?? ""} className={box}
          maxLength={100} /></label>
      <div className="flex items-end"><button type="submit" className={
        "min-h-10 rounded-xl bg-accent px-4 text-sm font-medium "
        + "text-accent-ink"}>{w(UI.preview)}</button></div>
    </form></Card>
    <SectionTitle>{w(UI.download)}</SectionTitle>
    <div className="flex flex-wrap gap-2" data-testid="downloads">
      {(["pdf", "xlsx", "csv"] as const).map((fmt) => <a key={fmt}
        className={link} href={`/owner/reports/file?${qs}&format=${fmt}`}
        data-format={fmt}>{fmt === "xlsx" ? "Excel (XLSX)"
          : fmt.toUpperCase()}</a>)}
    </div>
    <SectionTitle hint={w(UI.scheduleLead)}>{w(UI.schedule)}
    </SectionTitle>
    <Card><form method="post" action="/owner/reports/schedule"
      className="flex flex-wrap items-end gap-3" data-testid="schedule">
      <input type="hidden" name="subject" value={subject} />
      <input type="hidden" name="lang" value={lang} />
      {Object.entries(f).map(([k, v]) => <input key={k} type="hidden"
        name={k} value={v} />)}
      <label className="text-xs text-ink-3">{w(UI.format)}
        <select name="format" className={box}><option value="pdf">PDF
        </option><option value="xlsx">XLSX</option><option value="csv">
          CSV</option></select></label>
      <label className="text-xs text-ink-3">{w(UI.cadence)}
        <select name="cadence" defaultValue="weekly" className={box}>
          <option value="daily">{w(UI.daily)}</option>
          <option value="weekly">{w(UI.weekly)}</option>
          <option value="monthly">{w(UI.monthly)}</option></select></label>
      <button type="submit" className={link}>{w(UI.schedule)}</button>
      {first(q.queued) ? <p role="status" className="text-sm text-accent">
        {w(UI.queuedNote)}</p> : null}
    </form></Card>
    <SectionTitle>{w(UI.queuedJobs)}</SectionTitle>
    {jobs.length === 0 ? <Card className="text-sm text-ink-2">
      {w(UI.noJobs)}</Card> : <ul className="grid gap-2" data-testid="jobs">
      {jobs.map((j) => <li key={j.id}><Card className="p-3 text-sm">
        {say(SUBJECT_L[j.subject], screen)} · {j.format.toUpperCase()} ·{" "}
        {j.lang} · {w(UI[j.cadence])} · {w(UI.queued)} ·{" "}
        {show(screen, "date", j.createdAt)}</Card></li>)}</ul>}
    <SectionTitle>{w(UI.preview)}</SectionTitle>
    <div dir={lang === "ar" ? "rtl" : "ltr"} lang={lang}
      data-testid="preview">
      {d ? <><h2 className="text-xl font-semibold">{say(d.title, lang)}
      </h2><p className="mb-4 text-ink-2">{say(d.lead, lang)}</p>
      <DatasetView d={d} lang={lang} /></>
        : <Card className="text-sm text-ink-2">{w(UI.idNeeded)}</Card>}
    </div>
  </div>;
}
