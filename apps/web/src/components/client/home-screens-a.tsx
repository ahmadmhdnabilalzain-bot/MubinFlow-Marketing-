import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { Badge } from "../ui/badge";
import { Photo } from "../ui/bakery";
import { Spark } from "./spark";

/* The first three screens of the home. Each is one full screen with
   its own picture and its own layout (round 7): a cover, a bleed, a
   ledger. Every band says its layout in data-layout. */
export const FULL = "min-h-[calc(100svh-5.5rem)]";

export type Reading = { key: string; name: string; standing: string;
  tone: "accent" | "warn" | "neutral"; values: (number | null)[];
  latest: string; path: string };

/** Screen one, a cover: the shopfront fills the screen, the title at
 * display size, the waiting count at 144 px, the one action. */
export function Cover({ hello, title, waiting, label, reviewNow, clear,
  questions, open, count }: { hello: string; title: string;
  waiting: string; label: string; reviewNow: string; clear: string;
  questions: string; open: string; count: number }) {
  return <section data-band="hero" data-layout="cover" className={
    `surface-deep flex ${FULL} flex-col justify-end gap-6 px-6 pb-10 `
    + "pt-24 sm:px-14 sm:pb-16"}>
    <Photo name="shopfront" className={"absolute inset-0 size-full "
      + "opacity-70 rtl:-scale-x-100"} />
    <span aria-hidden className={"absolute inset-0 bg-gradient-to-t "
      + "from-deep from-25% via-deep/55 to-deep/20"} />
    <div className="relative">
      <p className={"flex items-center gap-1.5 text-sm font-medium "
        + "text-deep-glow"}><Sparkles size={15} aria-hidden />{hello}</p>
      <h1 className="display mt-3 text-[5.5rem] leading-[.9] sm:text-9xl">
        {title}</h1>
      <Link href="/client/waiting" data-testid="tile-waiting"
        className="mt-6 flex items-baseline gap-4">
        <span className={"display figure text-[9rem] leading-none "
          + "text-deep-glow"}>
          {waiting}</span>
        <span className="text-xl text-deep-ink">{label}</span></Link>
      {count > 0 ? <Link href="/client/waiting" className={
        "press mt-8 flex min-h-14 items-center justify-center gap-2 "
        + "rounded-2xl bg-deep-glow px-6 text-base font-semibold text-deep "
        + "shadow-lg shadow-deep/40 sm:inline-flex"}>{reviewNow}
        <ArrowRight size={18} aria-hidden className="rtl:rotate-180" />
      </Link> : <p className="mt-6 max-w-md text-deep-mute">{clear}</p>}
      <Link href="/client/questions" data-testid="tile-questions"
        className={"mt-4 flex min-h-11 items-center gap-2 text-sm "
          + "text-deep-mute underline decoration-deep-glow "
          + "underline-offset-4"}>
        <span data-testid="questions-count" className={
          "figure font-semibold text-deep-ink"}>{open}</span>{questions}
      </Link>
    </div>
    <span aria-hidden className="ledge" />
  </section>;
}

/** Screen two, a bleed: the client's own next piece fills the width,
 * its words on the paper under it. */
export function Piece({ src, title, lead, action, platform, due, words }: {
  src: string; title: string; lead: string; action: string;
  platform: string; due: string; words: string }) {
  return <section data-band="piece" data-layout="bleed" className={
    `surface grid ${FULL} overflow-hidden md:grid-cols-2 `
    + "md:items-stretch"}>
    <Link href="/client/waiting" aria-label={title} className={
      "relative block aspect-[4/5] md:order-2 md:aspect-auto"}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="" data-photo="piece" className={
        "absolute inset-0 size-full object-cover"} />
      <span className={"absolute start-4 top-4 rounded-full bg-deep-glow "
        + "px-3 py-1 text-xs font-semibold text-deep"}>{title}</span>
      <span data-testid="piece-card" className={"surface-glass absolute "
        + "inset-x-4 bottom-4 rounded-2xl p-4 text-start text-ink"}>
        <span className="flex items-center justify-between text-xs">
          <span className="font-semibold">{platform}</span>
          <span className="text-ink-2">{due}</span></span>
        <span className="mt-1 line-clamp-2 block text-sm">{words}</span>
      </span>
    </Link>
    <div className="flex flex-col justify-center gap-4 px-6 py-10 sm:px-14">
      <h2 className="display text-5xl sm:text-7xl">{title}</h2>
      <p className="max-w-sm text-lg text-ink-2">{lead}</p>
      <Link href="/client/waiting" className={"press flex min-h-14 "
        + "items-center justify-center gap-2 rounded-2xl bg-accent px-6 "
        + "font-semibold text-accent-ink sm:inline-flex sm:self-start"}>
        {action}<ArrowRight size={18} aria-hidden
          className="rtl:rotate-180" /></Link>
    </div>
  </section>;
}

/** Screen three, a ledger: the racks as a header, then one row per
 * target: its name, its latest reading large, its wide line. */
export function Ledger({ rows, title, lead, latest, href }: {
  rows: Reading[]; title: string; lead: string; latest: string;
  href: string }) {
  return <section data-band="figures" data-layout="ledger" className={
    `surface-deep ${FULL}`}>
    <Link href={href} data-testid="tile-figures" className={
      "press relative block h-64 sm:h-80"}>
      <Photo name="racks" className="absolute inset-0 size-full opacity-80" />
      <span aria-hidden className={"absolute inset-0 bg-gradient-to-t "
        + "from-deep via-deep/50 to-deep/10"} />
      <span className="absolute inset-x-6 bottom-4 sm:inset-x-12">
        <span className="flex items-center justify-between gap-3">
          <h2 className="display text-6xl">{title}</h2>
          <ArrowRight aria-hidden size={28} className={
            "text-deep-glow rtl:rotate-180"} /></span>
        <span className="mt-1 block text-deep-mute">{lead}</span></span>
    </Link>
    <ul className="grid gap-0 px-6 pb-8 sm:px-12 md:grid-cols-2 md:gap-x-12">
      {rows.map((c) => <li key={c.key}
        className="border-t border-deep-ink/15 py-6">
        <div className="flex items-center justify-between gap-3">
          <span className="display text-2xl">{c.name}</span>
          <Badge tone={c.tone}>{c.standing}</Badge></div>
        <p className="mt-1 text-sm text-deep-mute">{c.path}</p>
        <p className="mt-2 flex items-baseline gap-3">
          <span className="display figure text-7xl text-deep-glow">
            {c.latest}</span>
          <span className="text-sm text-deep-mute">{latest}</span></p>
        <div className="mt-3"><Spark label={c.name} values={c.values} wide />
        </div></li>)}
    </ul>
  </section>;
}
