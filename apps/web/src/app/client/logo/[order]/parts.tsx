// The parts of the logo screen, from the app's own components.
import { Button, Card, CardHeader, Field, Input, Status, Textarea }
  from "../../../../components/app";
import { Select } from "../../../../components/client/select";
import { Submit } from "../../../../components/client/submit";
import { WordGuard } from "../../../../components/client/word-guard";
import { appLine } from "../../../../lib/app-lines";
import { LOGO_PIECES } from "../../../../lib/logo-pieces";
import type { LogoScreen } from "../../../../server/logo-view-node";
import { logoForm } from "./actions";
import type { Words } from "./words";
import pkg from "../../../../../../../org/logo-package.json";

type Base = { order: string; w: Words };
const Hidden = ({ order, kind }: { order: string; kind: string }) => <>
  <input type="hidden" name="order" value={order} />
  <input type="hidden" name="kind" value={kind} /></>;

/** What the service hands over: one line for each step of the package
 * (LEDGER 5dj), so the two lists cannot drift apart. */
export function Gets({ w }: { w: Words }) {
  return <Card><div lang={w.lang}><CardHeader level={2}
    title={w.text("gets")} /></div>
    <ul className="grid gap-1.5">{pkg.steps.map((s) => <li key={s.id}
      data-part={s.id} className="app-t-body">{w(`part.${s.id}`)}</li>)}
    </ul></Card>;
}

export function Send({ order, kind, label }: { order: string;
  kind: string; label: React.ReactNode }) {
  return <form action={logoForm}><Hidden order={order} kind={kind} />
    <Submit className="w-full sm:w-auto">{label}</Submit></form>;
}

export function Ideas({ v, order, w, src }: Base & { v: LogoScreen;
  src: (id: string) => string }) {
  const sets = [...new Set(v.ideas.map((i) => i.set))];
  return <>
    {v.picked && v.canPick ? <p className="app-t-small">{w("pick-open",
      { minutes: Math.max(1, Math.ceil(v.pickSecondsLeft / 60)) })}</p>
      : v.picked ? <p className="app-t-small">{w("pick-locked-note")}</p>
        : null}
    {sets.map((n) => <section key={n} className="grid gap-3">
      <h2 className="app-t-h2">{w("set", { n })}</h2>
      {v.ideas.filter((i) => i.set === n).map((i) => <Card key={i.id}
        data-testid="idea">
        <div lang="en"><CardHeader level={3} title={i.name}
          action={v.picked === i.id
            ? <Status tone="ok">{w("picked")}</Status> : undefined} />
        </div>
        {i.picture ? <img src={src(i.id)} alt={i.name}
          width={800} height={600} className="mb-3 h-auto max-w-full" />
          : <p className="app-t-small mb-3">{w("no-picture")}</p>}
        {v.canPick && v.picked !== i.id ? <form action={logoForm}>
          <Hidden order={order} kind="pick" />
          <input type="hidden" name="concept" value={i.id} />
          <Button type="submit" variant="secondary">{w("pick")}</Button>
        </form> : null}</Card>)}
    </section>)}
  </>;
}

const Words40 = ({ id, w }: { id: string; w: Words }) =>
  <WordGuard kind="chat">
    <Field id={id} label={w.text("words")}>
      <Textarea name="text" required dir="auto" /></Field>
  </WordGuard>;

export function Feedback({ v, order, w }: Base & { v: LogoScreen }) {
  return <Card data-testid="feedback">
    <div lang={w.lang} dir={w.lang === "ar" ? "rtl" : "ltr"}>
    <CardHeader level={2} title={w.text("feedback-title")} />
    <form action={logoForm} className="grid gap-3">
      <Hidden order={order} kind="feedback" />
      <Field id="about" label={w.text("about")}>
        <Select name="concept" defaultValue={v.picked ?? ""}>
          <option value="">{w.text("all")}</option>
          {v.ideas.map((i) => <option key={i.id} value={i.id}>{i.name}
          </option>)}</Select></Field>
      <Words40 id="logo-feedback" w={w} />
      <Submit className="w-full sm:w-auto sm:justify-self-start">
        {w("send")}</Submit>
    </form></div></Card>;
}

export function Change({ order, w }: Base) {
  return <Card data-testid="change">
    <div lang={w.lang} dir={w.lang === "ar" ? "rtl" : "ltr"}>
    <CardHeader level={2} title={w.text("change-title")} />
    <form action={logoForm} className="grid gap-3">
      <Hidden order={order} kind="change" />
      <Field id="piece" label={w.text("piece")}>
        <Select name="piece">{LOGO_PIECES.map((p) => <option key={p}
          value={p}>{w.text(`piece-${p}`)}</option>)}</Select></Field>
      <Words40 id="logo-change" w={w} />
      <label className="flex min-h-11 items-center gap-2 app-t-body">
        <input type="checkbox" name="fact" />{w("fact")}</label>
      <Submit className="w-full sm:w-auto sm:justify-self-start">
        {w("send")}</Submit>
    </form></div></Card>;
}

/** Folders of things the service made once and no longer does. */
const RETIRED = /^(profile|forms)\/|(^|\/)signage\//;

export function Files({ v, w, zip }: Base & { v: LogoScreen;
  zip: string }) {
  return <Card data-testid="files">
    <div lang={w.lang} dir={w.lang === "ar" ? "rtl" : "ltr"}>
    <CardHeader level={2} title={w.text("files")} />
    {v.done ? <p className="app-t-body mb-2">{w("done")}</p> : null}
    <ul className="m-0 grid list-none gap-1 p-0">{v.files.map((f) =>
      <li key={f} className="app-t-small" lang="en" dir="ltr">{f}
        {RETIRED.test(f) ? <> ({w("retired")})</> : null}</li>)}</ul>
    {v.zip ? <a href={zip} data-testid="logo-zip" className={
      "app-t-label mt-2 inline-flex min-h-11 items-center underline"}>
      {w("download")}</a> : null}
    </div></Card>;
}

/** The brief to read, and the client's own typed yes. Its lines are
 * held in English until their Arabic passes the gate (4wa). */
export function Brief({ order, text, lang }: { order: string;
  text: string; lang: "en" | "ar" }) {
  const say = (id: string) => appLine("app-logo", id, lang);
  return <Card data-testid="brief">
    <div lang="en" dir="ltr"><CardHeader level={2}
      title={say("brief-title")} /></div>
    <p dir="auto" className="app-t-body mb-3 whitespace-pre-line">{text}</p>
    <form action={logoForm} className="grid gap-3">
      <Hidden order={order} kind="confirm-brief" />
      <p lang="en" dir="ltr" className="app-t-small">{say("brief-yes")}</p>
      <Input name="text" dir="auto" maxLength={40} required
        autoComplete="off" aria-label={say("brief-yes")} />
      <Submit className="w-full sm:w-auto sm:justify-self-start">
        <span lang="en">{say("brief-confirm")}</span></Submit>
    </form></Card>;
}
