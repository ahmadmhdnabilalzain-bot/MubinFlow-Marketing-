// The home screen's view: it shows what it is given and nothing else.
import Link from "next/link";
import { ArrowRight, BarChart3, Bell, CheckCircle2, ChevronRight,
  CircleHelp, ListChecks, Receipt, Tags } from "lucide-react";
import { Badge, Button, Card, EmptyState, Status, Stepper }
  from "../../components/app";
import { Say, type Line } from "../parts";
import type { HomeDone, HomeProps, HomeTimeline } from "./props";
import "./view.css";

const STAGES = ["received", "in-progress", "delivered", "closed"] as const;
const TONE = { ahead: "ok", "on-the-path": "ok", behind: "warn",
  "not-read": "neutral" } as const;

function Hero({ p }: { p: HomeProps }) {
  const { words: w, order } = p;
  const at = order ? STAGES.indexOf(order.stage) : -1;
  return <section data-testid="home-hero" className={
    "rounded-app-sheet bg-app-ink p-6 text-app-on-ink md:p-9"}>
    <p className="app-t-small !text-app-on-ink"><Say w={w.hello} /></p>
    <h1 className="app-t-display !text-app-on-ink">
      <Say w={w.title} /></h1>
    {order ? <div className="mt-6">
      <h2 className="app-t-label !text-app-on-ink">
        <Say w={w.orderTitle} /></h2>
      <p className="app-t-small !text-app-on-ink">{order.tier} ·{" "}
        <bdi dir="ltr">{order.period}</bdi></p>
      {p.pay && order.state !== "paid" ? <p data-testid="order-state">
        <Say w={w.states[order.state]} /></p> : null}
      <ol className="m-0 mt-3 grid list-none grid-cols-4 gap-1.5 p-0">
        {STAGES.map((s, i) => <li key={s}
          aria-current={i === at ? "step" : undefined}
          className={i === at ? "font-semibold" : "opacity-65"}>
          <Say w={w.stages[s]} /></li>)}
      </ol>
      {p.links.job ? <Button asChild variant="secondary" className="mt-4">
        <Link href={p.links.job}><Say w={w.openJob} />
          <ArrowRight size={16} aria-hidden className="app-dir" />
        </Link></Button> : null}
    </div> : <div className="mt-6">
      <p className="app-t-h3 !text-app-on-ink">
        <Say w={w.noOrderTitle} /></p>
      <p className="app-t-small !text-app-on-ink">
        <Say w={w.noOrderLead} /></p>
      <Button asChild variant="secondary" className="mt-4">
        <Link href={p.links.newOrder}><Say w={w.noOrderAction} /></Link>
      </Button>
    </div>}
  </section>;
}

function Next({ p }: { p: HomeProps }) {
  const { next } = p;
  const Icon = next.action ? Bell : CheckCircle2;
  const state = next.kind === "questions" ? "ask"
    : next.action ? "needs" : "clear";
  return <Card className="mt-5 flex flex-col gap-4"
    data-testid="home-status" data-state={state}>
    <div className="flex gap-3">
      <Icon size={20} aria-hidden />
      <div>
        <h2 className="app-t-h3"><Say w={next.title} /></h2>
        <p className="app-t-small"><Say w={next.lead} /></p>
      </div>
    </div>
    {next.action ? <Button asChild className="w-full sm:w-auto">
      <Link href={next.action.href}><Say w={next.action.label} />
        <ArrowRight size={16} aria-hidden className="app-dir" /></Link>
    </Button> : null}
  </Card>;
}

function Door({ href, Icon, word, badge, id, children }: {
  href: string; Icon: typeof Bell; word: Line; id: string;
  badge?: React.ReactNode; children?: React.ReactNode }) {
  return <Link href={href} className="app-focus block rounded-app-card"
    data-testid={`tile-${id}`}>
    <Card interactive>
      <div className="flex min-h-11 items-center gap-3">
        <Icon size={20} aria-hidden />
        <span className="app-t-h3 flex-1"><Say w={word} /></span>
        {badge}
        <ChevronRight size={18} aria-hidden className="app-dir" />
      </div>
      {children}
    </Card></Link>;
}

function Figures({ p }: { p: HomeProps }) {
  if (p.figures.length === 0) return null;
  return <>
    <p className="app-t-small mt-2"><Say w={p.words.figuresPeriod} /></p>
    <ul className="m-0 mt-2 grid list-none gap-2 p-0">
      {p.figures.map((f) => <li key={f.key}
        className="flex flex-wrap items-center justify-between gap-2">
        <span className="app-t-small"><Say w={f.name} />{" · "}
          <Say w={f.platform} /></span>
        {f.value ? <bdi dir="ltr" className="figure">{f.value}</bdi> : null}
        {f.path ? <span className="app-t-small">
          <Say w={p.words.figuresTarget} />{" "}
          <bdi dir="ltr">{f.path}</bdi></span> : null}
        <Status tone={TONE[f.standing]}><Say w={f.standingWord} /></Status>
      </li>)}
    </ul>
  </>;
}

function Places({ p }: { p: HomeProps }) {
  const { words: w, links: l } = p;
  const count = (v: string, id?: string) => <Badge className="figure"
    data-testid={id}>{v}</Badge>;
  return <div className="grid items-start gap-3 md:grid-cols-2">
    <Door href={l.waiting} id="waiting" Icon={Bell} word={w.waiting}
      badge={count(p.shown.waiting)} />
    <Door href={l.chat} id="chat" Icon={CircleHelp} word={w.questions}
      badge={count(p.shown.questions, "questions-count")} />
    <Door href={l.setup} id="setup" Icon={ListChecks} word={w.setup}
      badge={<Badge className="figure" dir="ltr">{p.shown.setup}</Badge>} />
    <Door href={l.figures} id="figures" Icon={BarChart3} word={w.figures}>
      <Figures p={p} /></Door>
    {p.adsShown ? <Door href={l.adsFigures} id="ads-figures"
      Icon={BarChart3} word={w.adsFigures} /> : null}
    <Door href={l.plan} id="plan" Icon={Tags} word={w.plan} />
    <Door href={l.orders} id="orders" Icon={Receipt} word={w.orders} />
  </div>;
}

function Done({ row, p }: { row: HomeDone; p: HomeProps }) {
  return <>
    {row.times.length === 1
      ? <bdi className="figure block">{row.times[0]}</bdi>
      : <details data-testid="timeline-group">
        <summary className="min-h-11 cursor-pointer py-2">
          <bdi className="figure">{row.times[0]}</bdi></summary>
        <ul className="m-0 list-none p-0">{row.times.slice(1).map((t, i) =>
          <li key={`${t}-${i}`}><bdi className="figure">{t}</bdi></li>)}
        </ul>
      </details>}
    {row.href ? <Link href={row.href}
      className="app-t-label inline-flex min-h-11 items-center gap-1">
      <Say w={p.words.open} />
      <ChevronRight size={16} aria-hidden className="app-dir" /></Link>
      : null}
  </>;
}

const SHOWN = 5;

function Timeline({ t, p }: { t: HomeTimeline; p: HomeProps }) {
  const w = p.words;
  const labels = { doneLabel: w.timelineDone.text,
    currentLabel: w.now.text };
  const done = t.done.map((r, i) => ({ id: `${r.id}-${i}`,
    state: "done" as const,
    title: <span data-testid="timeline-entry" data-step={r.id}>
      <Say w={r.words} />{r.name ? <bdi> {r.name}</bdi> : null}</span>,
    note: <Done row={r} p={p} /> }));
  const todo = t.next.map((s) => ({ id: s.id,
    state: s.current ? "current" as const : "upcoming" as const,
    title: <span data-testid="timeline-next" data-step={s.id}
      className="flex flex-wrap items-center gap-2"><Say w={s.words} />
      {s.current ? <Status tone="mark"><Say w={w.now} /></Status> : null}
    </span> }));
  return <section data-testid="order-timeline">
    <h2 className="app-t-h2 mb-3 mt-8"><Say w={t.title} /></h2>
    {t.empty ? <EmptyState title={t.empty.text} /> : <Card>
      {todo.length > 0 ? <>
        <h3 className="app-t-h3 mb-3"><Say w={w.timelineNext} /></h3>
        <Stepper {...labels} steps={todo} /></> : null}
      {done.length > 0 ? <>
        <h3 className="app-t-h3 mb-3 mt-6"><Say w={w.timelineDone} /></h3>
        <Stepper {...labels} steps={done.slice(0, SHOWN)} /></> : null}
      {done.length > SHOWN ? <details>
        <summary data-testid="timeline-all"
          className="app-t-label min-h-11 cursor-pointer py-3">
          <Say w={w.showAll} /></summary>
        <Stepper {...labels} steps={done.slice(SHOWN)} />
      </details> : null}
    </Card>}
  </section>;
}

export function HomeView(p: HomeProps) {
  return <div className="app-rise screen-home">
    <Hero p={p} />
    <Next p={p} />
    {p.picture ? <img className="mt-5 w-full rounded-app-card"
      data-testid="home-picture" src={p.picture.src}
      alt={p.picture.alt.text} /> : null}
    <h2 className="app-t-h2 mb-3 mt-8"><Say w={p.words.places} /></h2>
    <Places p={p} />
    {p.timelines.map((t) => <Timeline key={t.key} t={t} p={p} />)}
    {p.timelineError ? <p role="alert" data-code={p.timelineError.code}>
      {p.timelineError.message}</p> : null}
  </div>;
}
