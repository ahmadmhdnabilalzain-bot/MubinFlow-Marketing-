import Link from "next/link";
import { FileText } from "lucide-react";
import { Badge, Button } from "../app";
import { DatasetView } from "./dataset";
import { FilterBar } from "./filters";
import { say, show, type Filters, type Subject } from "../../owner/model";
import { queryOf } from "../../owner/scope";
import { UI } from "../../owner/ui-words";
import { orderStateL, supportStateL } from "../../owner/words";
import type { OwnerData } from "../../server/owner/page";

const STATES: Partial<Record<Subject, [string[], (s: string) => {
  en: string; ar: string }]>> = {
  orders: [["awaiting-payment", "payment-failed", "paid"], orderStateL],
  support: [["open", "closed"], supportStateL],
};

/** The frame every owner's view shares: title, as-of, a way to make a
 * report of exactly this view, the filters, then the figures. */
export function OwnerPage({ x, subject, action, filters, id, agents }: {
  x: OwnerData; subject: Subject; action: string; filters?: boolean;
  id?: string | undefined; agents?: boolean }) {
  const { d, lang, f, facts } = x;
  const q: Filters = { ...f, ...(id ? { id } : {}) };
  const report = `/owner/reports?subject=${subject}&${queryOf(q)}`;
  const st = STATES[subject];
  return <div className="app-rise">
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div className="min-w-0">
        <h1 className="app-t-h1">{say(d.title, lang)}</h1>
        <p className="app-t-lead mt-1 max-w-[60ch]">{say(d.lead, lang)}</p>
        <p className="app-t-caption mt-2 flex flex-wrap items-center gap-2">
          <Badge>{say(UI.readOnly, lang)}</Badge>
          <span>{say(UI.asOf, lang)} {show(lang, "date", d.asOf)}</span></p>
      </div>
      <Button asChild variant="secondary"><Link href={report}>
        <FileText size={16} strokeWidth={1.25} aria-hidden />
        {say(UI.report, lang)}</Link>
      </Button>
    </div>
    {filters ? <div className="mt-8"><FilterBar lang={lang} f={f}
      action={action} clients={facts.clients.map((c) => ({ id: c.client,
        name: lang === "ar" && c.nameAr ? c.nameAr : c.nameEn }))}
      {...(agents ? { agents: facts.agents } : {})}
      {...(st ? { states: st[0].map((s) => ({ id: s,
        name: say(st[1](s), lang) })) } : {})} /></div> : null}
    <div className="mt-8">
      <DatasetView d={d} lang={lang} /></div>
  </div>;
}
