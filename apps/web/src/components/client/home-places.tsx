// The other doors of the client's home, set as one quiet index under
// the month: a name, its count where it has one, and an arrow.
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export type Place = { href: string; title: string;
  badge?: React.ReactNode };

export function HomePlaces({ title, places }: { title: string;
  places: Place[] }) {
  return <nav aria-labelledby="places-h" className="mt-12 md:mt-16">
    <h2 id="places-h" className={"m-0 mb-2 text-[1.25rem] font-semibold "
      + "md:text-[1.5rem]"}>{title}</h2>
    <ul className={"m-0 grid list-none gap-x-10 p-0 md:grid-cols-2"}>
      {places.map((p) => <li key={p.href}
        className="border-b border-app-line">
        <Link href={p.href} data-testid={`tile-${p.href.split("/").pop()}`}
          className={"app-focus group flex min-h-16 items-center "
            + "justify-between gap-3 text-[1.0625rem] md:text-[1.25rem]"}>
          <span className="min-w-0">{p.title}</span>
          <span className="flex shrink-0 items-center gap-3">{p.badge}
            <ArrowRight size={18} aria-hidden className={
              "app-dir text-app-text-3"} /></span>
        </Link></li>)}
    </ul>
  </nav>;
}
