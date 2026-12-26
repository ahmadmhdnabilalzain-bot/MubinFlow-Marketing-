import { getLocale, getTranslations } from "next-intl/server";
import Link from "next/link";
import { ArrowRight, Bell, CheckCircle2, CircleHelp } from "lucide-react";
import { Button, Card } from "../app";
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
  waitingUs = false, answers = [], studying = false }:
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
    /** Orders that wait for answers before they can be paid. */
    answers?: { count: number; href: string }[];
    /** A study really runs: only after payment. */
    studying?: boolean }) {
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
    closed: Boolean(closed), waitingUs, answers: answers.length });
  const all = { href: "/client/waiting", label: a("needsAction") };
  const view = {
    several: () => ({ title: a("needsTitle"),
      lead: held("count", { n: things }), go: all }),
    pay: () => ({ title: s(owed[0]!.failed ? "payment-failed"
      : "awaiting-payment"), lead: p("waits"), go: {
      href: `/checkout/${client}?order=${owed[0]!.id}`,
      label: o("pay") } }),
    answers: () => ({ title: held("answers-title"),
      lead: held("answers-lead", { n: answers[0]!.count }),
      go: { href: answers[0]!.href, label: held("answers-go") } }),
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
    ask: () => ({ title: q("title"),
      lead: studying ? q("lead") : held("ask-only"),
      go: { href: "/client/chat", label: q("open") } }),
    clear: () => ({ title: a("clearTitle"), lead: a("clearLead"),
      go: null }),
  }[kind]();
  const state = kind === "ask" || kind === "clear" ? kind
    : kind === "waiting-us" ? "clear" : "needs";
  const Icon = { needs: Bell, ask: CircleHelp,
    clear: CheckCircle2 }[state];
  return <Card className="mt-5 flex flex-col gap-4 sm:flex-row
    sm:items-center sm:justify-between" data-testid="home-status"
  data-state={state}>
    <div className="flex min-w-0 items-start gap-3.5">
      <span aria-hidden className={"grid size-10 shrink-0 place-items-center "
        + "rounded-full " + (view.go ? "bg-app-warn-wash text-app-warn"
          : "bg-app-ok-wash text-app-ok")}>
        <Icon size={20} strokeWidth={1.75} /></span>
      <div className="min-w-0">
        <h2 className="app-t-h3 first-letter:uppercase">{view.title}</h2>
        {view.lead ? <p className="app-t-small mt-0.5">{view.lead}</p>
          : null}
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
    {view.go ? <Button asChild className="w-full shrink-0 sm:w-auto">
      <Link href={view.go.href}>{view.go.label}
        <ArrowRight size={16} aria-hidden className="app-dir" /></Link>
    </Button> : null}
  </Card>;
}
