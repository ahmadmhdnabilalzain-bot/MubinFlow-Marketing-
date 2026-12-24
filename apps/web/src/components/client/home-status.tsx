import { getLocale, getTranslations } from "next-intl/server";
import Link from "next/link";
import { ArrowRight, Bell, CheckCircle2, CircleHelp } from "lucide-react";
import { Button } from "../app";
import { bannerOf, type OwedOrder } from "../../lib/home-waits";
import { appLine } from "../../lib/app-lines";
import { shownDir, shownLang }
  from "../../../../../org/client-arabic/lines";

/** The one thing waiting, as its own row names it. */
export type OneThing = { title: string; lead?: string | undefined;
  go: { href: string; label: string } };

/** The home banner. One thing waiting is named, with its own action;
 * only several together read "something waits", and are counted. */
export async function HomeStatus({ waiting, openQuestions, docs = null,
  owed = [], one = null, client = "", step = null, steps, closed = null,
  waitingUs = false, posts = null }:
  { waiting: number; openQuestions: number;
    docs?: { title: string; action: string } | null;
    owed?: OwedOrder[]; one?: OneThing | null; client?: string;
    /** The client's current step, with its page when it can be done. */
    step?: { title: React.ReactNode; href: string | null } | null;
    /** How many steps a page takes now; `step` names the first. */
    steps?: number;
    /** The newest order was closed: said, with what to do. */
    closed?: { title: string; go: { href: string; label: string } }
      | null;
    /** An order is placed and we have not started on it. */
    waitingUs?: boolean;
    /** Posts of the month waiting for a yes, and where they are. */
    posts?: { n: number; href: string } | null }) {
  const a = await getTranslations("app.home");
  const q = await getTranslations("me.questions");
  const s = await getTranslations("me.plan.orderState");
  const o = await getTranslations("me.orders");
  const p = await getTranslations("payFirst");
  const w = await getTranslations("me.waiting");
  const lang = (await getLocale()) === "ar" ? "ar" : "en";
  const held = (id: string, vars = {}) => <span
    lang={shownLang(lang, `app-home.${id}`)}
    dir={shownDir(lang, `app-home.${id}`)}>
    {appLine("app-home", id, lang, vars)}</span>;
  const { kind, things } = bannerOf({ pay: owed.length, asks: waiting,
    docs: Boolean(docs), questions: openQuestions,
    step: Boolean(step), ...(steps ? { steps } : {}),
    closed: Boolean(closed), waitingUs });
  const all = { href: "/client/waiting", label: a("needsAction") };
  // posts wait on the month's own page: said before mere questions
  const month = posts && ["ask", "clear", "waiting-us"].includes(kind)
    ? { title: a("needsTitle"), lead: held("count", { n: posts.n }),
      go: { href: posts.href, label: a("needsAction") } } : null;
  const view = month ?? {
    several: () => ({ title: a("needsTitle"),
      lead: held("count", { n: things }), go: all }),
    pay: () => ({ title: s(owed[0]!.failed ? "payment-failed"
      : "awaiting-payment"), lead: p("waits"), go: {
      href: `/checkout/${client}?order=${owed[0]!.id}`,
      label: o("pay") } }),
    docs: () => ({ title: docs!.title, lead: w("lead"),
      go: { href: "/client/documents", label: docs!.action } }),
    one: () => ({ title: one?.title ?? w("otherTitle"),
      lead: one?.lead ?? w("lead"), go: one?.go ?? all }),
    step: () => ({ title: step!.title, lead: a("heroLead"),
      go: step!.href ? { href: step!.href, label: step!.title }
        : null }),
    closed: () => ({ title: closed!.title, lead: null,
      go: closed!.go }),
    "waiting-us": () => ({ title: a("orderTitle"),
      lead: held("not-started"), go: null }),
    ask: () => ({ title: q("title"), lead: q("lead"),
      go: { href: "/client/chat", label: q("open") } }),
    clear: () => ({ title: a("clearTitle"), lead: a("clearLead"),
      go: null }),
  }[kind]();
  const state = month ? "needs" : kind === "ask" || kind === "clear" ? kind
    : kind === "waiting-us" ? "clear" : "needs";
  const Icon = { needs: Bell, ask: CircleHelp,
    clear: CheckCircle2 }[state];
  const needs = state === "needs" || state === "ask";
  return <div className={"mt-5 flex flex-col gap-3 rounded-app-sheet p-4 "
    + "sm:flex-row sm:items-center sm:justify-between md:px-7 md:py-4 "
    + (needs ? "bg-app-mark text-[oklch(0.2_0_0)] [&_*]:!text-inherit "
      + "[&_a.home-go]:!text-app-on-ink" : "bg-app-sunken")}
  data-testid="home-status" data-state={state}>
    <div className="flex min-w-0 items-start gap-4">
      <span aria-hidden className={"hidden size-12 shrink-0 sm:grid "
        + "place-items-center rounded-full " + (needs ? "bg-black/10"
          : "bg-app-ok-wash text-app-ok")}>
        <Icon size={26} strokeWidth={1.75} /></span>
      <div className="min-w-0">
        <h2 className={"m-0 text-[1.25rem] font-semibold leading-tight "
          + "first-letter:uppercase md:text-[2rem]"}>{view.title}</h2>
        {view.lead ? <p className={"m-0 mt-1 text-[1rem] "
          + "md:text-[1.25rem]"}>{view.lead}</p> : null}
        {closed && kind !== "closed" ? <p className="app-t-small mt-1">
          {closed.title}{" "}<Link className={"inline-flex min-h-11 "
            + "items-center underline"} href={closed.go.href}>
            {closed.go.label}</Link></p> : null}
        {kind === "several" && docs ? <p className="app-t-small mt-1">
          {docs.title}{" "}<Link className={"inline-flex min-h-11 "
            + "items-center underline"} href="/client/documents">
            {docs.action}</Link></p> : null}
      </div>
    </div>
    {view.go ? <Button asChild className={"home-go w-full shrink-0 "
      + "sm:w-auto md:!h-14 md:!px-8 md:!text-[1.25rem]"}>
      <Link href={view.go.href}>{view.go.label}
        <ArrowRight size={18} aria-hidden className="app-dir" /></Link>
    </Button> : null}
  </div>;
}
