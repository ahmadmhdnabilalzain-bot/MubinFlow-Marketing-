import { notFound } from "next/navigation";
import { getLocale } from "next-intl/server";
import { Inbox } from "lucide-react";
import { Avatar, Badge, Button, Card, CardHeader, EmptyState, Field,
  Input, LanguageSwitch, SkeletonCard, Status, Stepper, Textarea,
  Timeline } from "../../components/app";
import { galleryCopy } from "./copy";
import { Live } from "./live";
import { Section } from "./section";


const SWATCHES = ["canvas", "surface", "sunken", "ink", "text-2", "text-3",
  "mark", "ok", "warn", "bad", "info"];

/** A development page: every app component, in the current language.
 * It does not exist in a production build. */
export default async function Gallery({ searchParams }:
  { searchParams: Promise<{ theme?: string }> }) {
  if (process.env.NODE_ENV === "production") notFound();
  const locale = (await getLocale()) === "ar" ? "ar" : "en";
  const c = galleryCopy[locale];
  const theme = (await searchParams).theme;
  return <main data-theme={theme === "dark" ? "dark" : undefined}
    className="app-scope min-h-dvh bg-app-canvas text-app-ink">
    <div className="mx-auto max-w-3xl px-4 pb-24 pt-8 md:px-8">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="app-t-h1">{c.title}</h1>
        <LanguageSwitch locale={locale} label={c.lang} />
      </header>
      <p className="app-t-lead mt-2">{c.lead}</p>
      <Type c={c} /><Colour c={c} /><Buttons c={c} /><Fields c={c} />
      <Cards c={c} /><Progress c={c} /><States c={c} /><Live c={c} />
      <Section id="g-people" title={c.people}>
        <div className="flex items-center gap-3">
          {c.avatars.split(", ").map((n) => <Avatar key={n} name={n} />)}
          <Avatar name="Omar Khalid" size="lg" />
          <Avatar name="Sara" size="sm" />
        </div>
      </Section>
    </div>
  </main>;
}

type P = { c: typeof galleryCopy.en };

function Type({ c }: P) {
  return <Section id="g-type" title={c.type}><Card className="space-y-3">
    <p className="app-t-display">{c.display}</p>
    <p className="app-t-h1">{c.h1}</p><p className="app-t-h2">{c.h2}</p>
    <p className="app-t-h3">{c.h3}</p><p className="app-t-lead">{c.lead2}</p>
    <p className="app-t-body">{c.body}</p>
    <p className="app-t-small">{c.small}</p>
    <p className="app-t-caption">{c.caption}</p>
  </Card></Section>;
}

function Colour({ c }: P) {
  return <Section id="g-colour" title={c.colour}>
    <ul className="m-0 grid list-none grid-cols-3 gap-3 p-0 md:grid-cols-4">
      {SWATCHES.map((n) => <li key={n}>
        <span className="block h-12 rounded-app-control shadow-app-ring"
          style={{ background: `var(--app-${n})` }} />
        <span className="app-t-caption mt-1 block">{n}</span>
      </li>)}
    </ul></Section>;
}

function Buttons({ c }: P) {
  return <Section id="g-buttons" title={c.buttons}>
    <div className="flex flex-wrap gap-3">
      <Button>{c.primary}</Button>
      <Button variant="secondary">{c.secondary}</Button>
      <Button variant="quiet">{c.quiet}</Button>
      <Button variant="danger">{c.danger}</Button>
      <Button loading>{c.loading}</Button>
      <Button disabled>{c.primary}</Button>
      <Button size="sm">{c.sm}</Button>
      <Button size="lg" block>{c.lg}</Button>
    </div></Section>;
}

function Fields({ c }: P) {
  return <Section id="g-fields" title={c.fields}>
    <Card className="space-y-4">
      <Field id="f-name" label={c.name} hint={c.nameHint}>
        <Input defaultValue="Al Noor Bakery" /></Field>
      <Field id="f-mail" label={c.email} error={c.emailErr}>
        <Input type="email" dir="ltr" defaultValue="noor@" /></Field>
      <Field id="f-story" label={c.story}>
        <Textarea placeholder={c.storyPh} /></Field>
    </Card></Section>;
}

function Cards({ c }: P) {
  return <Section id="g-cards" title={c.cards}>
    <div className="grid gap-3 md:grid-cols-2">
      <Card interactive>
        <CardHeader title={c.cardTitle} hint={c.cardHint}
          action={<Status tone="info">{c.info}</Status>} />
        <p className="app-t-body mb-4">{c.cardBody}</p>
        <Button size="sm" variant="secondary">{c.open}</Button>
      </Card>
      <Card className="flex flex-wrap content-start gap-2">
        <Status tone="ok">{c.ok}</Status>
        <Status tone="warn">{c.warn}</Status>
        <Status tone="bad">{c.bad}</Status>
        <Status tone="info" live>{c.live}</Status>
        <Badge tone="mark">{c.mark}</Badge>
        <Badge>{c.neutral}</Badge>
      </Card>
    </div></Section>;
}

function Progress({ c }: P) {
  const st = (s: "done" | "current" | "upcoming", i: number) => ({
    id: `s${i}`, state: s, title: c[`s${i}` as "s1"],
    note: c[`s${i}n` as "s1n"] });
  return <Section id="g-progress" title={c.progress}>
    <div className="grid gap-3 md:grid-cols-2">
      <Card><Stepper doneLabel={c.done} currentLabel={c.current}
        steps={[st("done", 1), st("current", 2), st("upcoming", 3),
          st("upcoming", 4)]} /></Card>
      <Card><Timeline items={[
        { id: "a", time: "20 Dec, 09:30", title: c.h1t, body: c.h1b },
        { id: "b", time: "19 Dec, 16:10", title: c.h2t, body: c.h2b },
        { id: "c", time: "18 Dec, 11:00", title: c.h3t }]} /></Card>
    </div></Section>;
}

function States({ c }: P) {
  return <Section id="g-states" title={c.states}>
    <div className="grid gap-3 md:grid-cols-2">
      <EmptyState icon={<Inbox size={20} />} title={c.emptyTitle}
        body={c.emptyBody} action={<Button>{c.emptyAction}</Button>} />
      <SkeletonCard label={c.loadingNote} />
    </div></Section>;
}
