import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { Photo } from "../ui/bakery";
import { FULL } from "./home-screens-a";

/* The last three screens of the home (round 7): a frame, a dial and a
   poster, none like the three above. */

/** Screen four, a frame: the plan's title large, three kraft boxes in
 * a tilted frame, one round arrow standing on its corner. */
export function Frame({ title, lead, href }: { title: string;
  lead: string; href: string }) {
  return <section data-band="plan" data-layout="frame" className={
    `relative flex ${FULL} flex-col justify-between gap-8 px-2 py-8 `
    + "sm:px-10"}>
    <div>
      <h2 className="display text-6xl sm:text-8xl">{title}</h2>
      <p className="mt-3 max-w-sm text-lg text-ink-2">{lead}</p></div>
    <Link href={href} data-testid="tile-plan" aria-label={title}
      className="press group relative block">
      <Photo name="boxes" className={"aspect-[5/6] w-full rotate-2 "
        + "sm:aspect-[4/3] "
        + "rounded-[2.5rem] shadow-2xl shadow-ink/30 rtl:-rotate-2"} />
      <span className={"absolute -bottom-6 end-4 grid size-20 "
        + "place-items-center rounded-full bg-accent text-accent-ink "
        + "shadow-xl transition group-hover:scale-105"}>
        <ArrowRight size={30} aria-hidden className="rtl:rotate-180" />
      </span>
    </Link>
  </section>;
}

export type Step = { key: string; name: string; done: boolean };

/** Screen five, a dial: the bowls in a round window, the count of
 * steps done over it, then the six steps in a list. */
export function Dial({ done, all, title, lead, steps, href }: {
  done: string; all: string; title: string; lead: string; steps: Step[];
  href: string }) {
  return <section data-band="setup" data-layout="dial" className={
    `surface ${FULL} flex flex-col items-center gap-6 px-6 py-10 sm:px-14`}>
    <Link href={href} data-testid="tile-setup" aria-label={title}
      className="press relative block w-[72%] max-w-sm">
      <Photo name="bowls" className={"aspect-square w-full rounded-full "
        + "shadow-xl shadow-ink/25"} />
      <span dir="ltr" className={"display figure absolute inset-x-0 "
        + "-bottom-6 mx-auto w-fit rounded-full bg-accent px-6 py-2 "
        + "text-6xl text-accent-ink"}>{done}
        <span className="text-2xl text-deep-mute"> / {all}</span></span>
    </Link>
    <div className="mt-6 w-full text-center">
      <h2 className="display text-4xl sm:text-5xl">{title}</h2>
      <p className="mx-auto mt-2 max-w-sm text-ink-2">{lead}</p></div>
    <ol className="w-full max-w-md divide-y divide-ink/10">
      {steps.map((s) => <li key={s.key} data-done={s.done}
        className="flex items-center gap-4 py-3">
        <span aria-hidden className={`grid size-8 place-items-center `
          + `rounded-full ${s.done ? "bg-deep-glow text-deep"
            : "border border-ink/25"}`}>
          {s.done ? <Check size={16} /> : null}</span>
        <span className={`display text-2xl ${s.done ? "" : "text-ink-3"}`}>
          {s.name}</span></li>)}
    </ol>
  </section>;
}

/** Screen six, a poster: the parcel above, the last door's name set
 * as huge type at the foot, one arrow. */
export function Poster({ title, lead, href }: { title: string;
  lead: string; href: string }) {
  return <section data-band="orders" data-layout="poster" className={
    `surface-deep flex ${FULL} flex-col justify-end`}>
    <Photo name="parcel" className={"absolute inset-x-0 top-0 h-[62%] "
      + "w-full opacity-90"} />
    <span aria-hidden className={"absolute inset-0 bg-gradient-to-t "
      + "from-deep from-40% via-deep/40 to-transparent"} />
    <Link href={href} data-testid="tile-orders" className={
      "press group relative block px-6 pb-10 sm:px-14 sm:pb-16"}>
      <h2 className="display text-[4.25rem] leading-[.95] sm:text-9xl">
        {title}</h2>
      <p className="mt-4 max-w-sm text-deep-mute">{lead}</p>
      <span className={"mt-6 grid size-16 place-items-center rounded-full "
        + "bg-deep-glow text-deep transition group-hover:translate-x-1 "
        + "rtl:group-hover:-translate-x-1"}>
        <ArrowRight size={28} aria-hidden className="rtl:rotate-180" />
      </span></Link>
    <span aria-hidden className="ledge" />
  </section>;
}

export type Place = { href: string; name: string; value?: string };

/** Screen seven, an index: the counter picture as a short header,
 * then every place of the app in one ruled list. */
export function Index({ title, places }: { title: string;
  places: Place[] }) {
  return <section data-band="index" data-layout="index" className={
    "relative overflow-hidden rounded-[1.75rem] bg-sunk"}>
    <Photo name="counter" className="h-44 w-full sm:h-64" />
    <div className="px-6 pb-8 pt-6 sm:px-14">
      <h2 className="display text-4xl sm:text-5xl">{title}</h2>
      <ul className={"mt-4 grid divide-y divide-ink/10 md:grid-cols-2 "
        + "md:gap-x-12"}>
        {places.map((p) => <li key={p.href}><Link href={p.href}
          className="press flex min-h-14 items-center gap-3 py-3">
          <span className="display flex-1 text-xl">{p.name}</span>
          {p.value ? <span dir="ltr" className="figure text-ink-2">
            {p.value}</span> : null}
          <ArrowRight size={18} aria-hidden className={
            "text-ink-3 rtl:rotate-180"} /></Link></li>)}
      </ul></div>
  </section>;
}
