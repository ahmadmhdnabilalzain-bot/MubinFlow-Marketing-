import Link from "next/link";
import { ArrowRight, type LucideIcon } from "lucide-react";
import { Badge } from "../ui/badge";
import { PanelArt } from "../ui/hero";
import { Spark } from "./spark";

export type Door = { href: string; title: string;
  Icon: LucideIcon; end?: React.ReactNode;
  below?: React.ReactNode };

/** The doors of the app, set as large type on the page itself, a
 * hairline between each: no card, no icon chip. */
export function Doors({ doors, label }: { doors: Door[]; label: string }) {
  return <nav aria-label={label} className="surface p-3 sm:p-5">
    <ul className="divide-y divide-ink/10">
      {doors.map((r) => <li key={r.href}>
        <Link href={r.href} data-testid={`tile-${r.href.split("/").pop()}`}
          className={"press group flex min-h-24 items-center gap-4 "
            + "px-2 py-5"}>
          <span aria-hidden className={"grid size-12 shrink-0 "
            + "place-items-center rounded-2xl bg-accent text-accent-ink"}>
            <r.Icon size={22} strokeWidth={1.7} /></span>
          <span className="display flex-1 text-3xl sm:text-4xl">
            {r.title}</span>
          {r.end}
          <ArrowRight aria-hidden size={26} className={"shrink-0 "
            + "text-ink-3 transition group-hover:translate-x-1 "
            + "rtl:rotate-180 rtl:group-hover:-translate-x-1"} />
        </Link>
        {r.below ? <div className="pb-5 ps-[4.5rem]">{r.below}</div> : null}
      </li>)}
    </ul>
  </nav>;
}

export type Reading = { key: string; name: string; standing: string;
  tone: "accent" | "warn" | "neutral"; values: (number | null)[] };

/** The figures band: each target's real daily readings as a wide
 * line on ink, its standing beside it. */
export function FigureLines({ rows, title, href }: { rows: Reading[];
  title: string; href: string }) {
  return <section className="surface-deep px-6 py-9 sm:px-12 sm:py-12">
    <PanelArt art="horizon" />
    <Link href={href} data-testid="tile-figures" className={"press "
      + "flex items-center justify-between gap-3"}>
      <h2 className="display text-5xl sm:text-6xl">{title}</h2>
      <ArrowRight aria-hidden size={26} className={"text-deep-glow "
        + "rtl:rotate-180"} /></Link>
    <ul className="mt-8 grid gap-8 md:grid-cols-2">
      {rows.map((c) => <li key={c.key}>
        <div className="flex items-center justify-between gap-3">
          <span className="display text-2xl">{c.name}</span>
          <Badge tone={c.tone}>{c.standing}</Badge></div>
        <div className="mt-3 rounded-2xl bg-deep-ink/5 p-3">
          <Spark label={c.name} values={c.values} wide />
        </div>
      </li>)}
    </ul>
  </section>;
}
