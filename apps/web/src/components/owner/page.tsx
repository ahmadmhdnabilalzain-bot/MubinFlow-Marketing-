import Link from "next/link";
import { FileText } from "lucide-react";
import { Badge } from "../ui/badge";
import { DatasetView } from "./dataset";
import { FilterBar } from "./filters";
import { say, show, type Filters, type Subject } from "../../owner/model";
import { queryOf } from "../../owner/scope";
import { UI } from "../../owner/ui-words";
import { orderStateL } from "../../owner/words";
import type { OwnerData } from "../../server/owner/page";

/** The frame every owner's view shares: title, as-of, a way to make a
 * report of exactly this view, the filters, then the figures. */
export function OwnerPage({ x, subject, action, filters, id, agents }: {
  x: OwnerData; subject: Subject; action: string; filters?: boolean;
  id?: string | undefined; agents?: boolean }) {
  const { d, lang, f, facts } = x;
  const q: Filters = { ...f, ...(id ? { id } : {}) };
  const report = `/owner/reports?subject=${subject}&${queryOf(q)}`;
  return <div className="rise">
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="min-w-0">
        <h1 className="text-2xl font-semibold tracking-tight">
          {say(d.title, lang)}</h1>
        <p className="mt-1 text-ink-2">{say(d.lead, lang)}</p>
        <p className="mt-1 flex items-center gap-2 text-xs text-ink-3">
          <Badge>{say(UI.readOnly, lang)}</Badge>
          {say(UI.asOf, lang)} {show(lang, "date", d.asOf)}</p>
      </div>
      <Link href={report} className={"inline-flex min-h-10 items-center "
        + "gap-2 rounded-xl border border-line px-4 text-sm "
        + "hover:bg-wash"}><FileText size={16} aria-hidden />
        {say(UI.report, lang)}</Link>
    </div>
    {filters ? <div className="mt-6"><FilterBar lang={lang} f={f}
      action={action} clients={facts.clients.map((c) => ({ id: c.client,
        name: lang === "ar" && c.nameAr ? c.nameAr : c.nameEn }))}
      {...(agents ? { agents: facts.agents } : {})}
      {...(subject === "orders" ? { states: ["awaiting-payment",
        "payment-failed", "paid"].map((s) => ({ id: s,
        name: say(orderStateL(s), lang) })) } : {})} /></div> : null}
    <div className={filters ? "" : "mt-6"}>
      <DatasetView d={d} lang={lang} /></div>
  </div>;
}
