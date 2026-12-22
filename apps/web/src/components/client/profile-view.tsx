// The profile page: a product at a time, each line with where it came
// from and when, a way to change it or take it away, and what it said
// before. Documents below, with whether each was read. Phone first.
import type {
  MarketingDossier, MarketingDossierFact,
} from "@payroll/contract";
import { Badge, Button, Card, EmptyState, Input } from "../app";
import { appLine } from "../../lib/app-lines";
import { day as dayLabel } from "../../lib/format";

type L = "en" | "ar";
type Send = (f: FormData) => Promise<void>;
type Acts = { remove: Send; confirm: Send; change: Send };
const w = (l: L, k: string, v: Record<string, string> = {}) =>
  appLine("profile", k, l, v);

const from = (l: L, f: MarketingDossierFact,
  names: ReadonlyMap<string, string>) => w(l,
  `from.${f.source.kind}`, { ref: names.get(f.source.ref)
    ?? f.source.ref,
    day: dayLabel(l, f.at.slice(0, 10)) })
  + (f.source.page ? ` · ${w(l, "page", { page: f.source.page })}` : "");

function Act({ id, action, label, variant }: { id: string; action: Send;
  label: string; variant: "secondary" | "quiet" | "primary" }) {
  return <form action={action}><input type="hidden" name="id" value={id} />
    <Button type="submit" variant={variant} size="sm">{label}</Button>
  </form>;
}

function Line({ f, was, l, acts, names }: { f: MarketingDossierFact;
  was: MarketingDossierFact[]; l: L; acts: Acts;
  names: ReadonlyMap<string, string> }) {
  return <li className="grid gap-2 py-4" data-testid="profile-line">
    <p dir="auto" className="app-t-body break-words">{f.say}</p>
    <p dir="auto" className="app-t-small break-words">{from(l, f, names)}</p>
    <div className="flex flex-wrap items-start gap-2">
      {f.unconfirmed ? <><Badge tone="warn">{w(l, "unsure")}</Badge>
        <Act id={f.id} action={acts.confirm} label={w(l, "right")}
          variant="primary" /></> : null}
      <details className="min-w-0 open:basis-full">
        <summary className={"app-focus flex min-h-11 cursor-pointer "
          + "items-center rounded-app-control px-3.5 text-[0.9375rem] "
          + "font-medium text-app-ink hover:bg-app-sunken md:min-h-9 "
          + "md:text-[0.8125rem]"}>{w(l, "change")}</summary>
        <form action={acts.change} className="mt-2 flex flex-wrap gap-2">
          <input type="hidden" name="id" value={f.id} />
          <Input name="say" defaultValue={f.say} dir="auto" required
            maxLength={1200} aria-label={w(l, "change")}
            className="min-w-0 flex-1 basis-60" />
          <Button type="submit" size="sm">{w(l, "save")}</Button>
        </form>
      </details>
      <Act id={f.id} action={acts.remove} label={w(l, "remove")}
        variant="quiet" />
    </div>
    {was.map((o) => <p key={o.id} dir="auto"
      className="app-t-small line-through decoration-app-text-3">
      {w(l, "before", { words: o.say })}</p>)}
  </li>;
}

function Group({ d, product, l, acts }: { d: MarketingDossier;
  product: string | undefined; l: L; acts: Acts }) {
  const live = d.facts.filter((f) => f.product === product
    && !f.replacedBy && !f.removedAt);
  if (!live.length) return null;
  const names = new Map(d.documents.map((x) => [x.id, x.name]));
  const areas = [...new Set(live.map((f) => f.area))];
  return <section className="grid gap-3">
    <h2 className="app-t-h2" dir="auto">{product ?? w(l, "business")}</h2>
    {areas.map((a) => <Card key={a} className="py-3">
      <h3 className="app-t-h3 pt-2">{w(l, `area.${a}`)}</h3>
      <ul className="m-0 list-none divide-y divide-app-line p-0">
        {live.filter((f) => f.area === a).map((f) => <Line key={f.id}
          f={f} l={l} acts={acts} names={names}
          was={d.facts.filter((o) => o.replacedBy === f.id)} />)}
      </ul></Card>)}
  </section>;
}

function Documents({ d, l }: { d: MarketingDossier; l: L }) {
  const docs = d.documents.filter((x) => !x.removedAt);
  if (!docs.length) return null;
  return <section className="grid gap-3">
    <h2 className="app-t-h2">{w(l, "documents")}</h2>
    <Card><ul className="m-0 list-none divide-y divide-app-line p-0">
      {docs.map((x) => <li key={x.id} className={"flex flex-wrap "
        + "items-center justify-between gap-2 py-3"}>
        <span dir="auto" className="app-t-body min-w-0 break-words">
          {x.name}</span>
        {x.sheet ? <Badge tone="ok">{w(l, "read", {
          n: String(x.sheet.facts) })}</Badge>
          : <Badge tone="warn">{w(l, "unread")}</Badge>}
      </li>)}
    </ul></Card>
  </section>;
}

export function ProfileView({ profile: d, l, ...acts }:
  { profile: MarketingDossier; l: L } & Acts) {
  const products = [undefined, ...d.products];
  const none = !d.facts.some((f) => !f.removedAt) && !d.documents.length;
  return <main data-testid="profile-page" className={"app-scope mx-auto "
    + "grid max-w-3xl gap-6 px-4 pb-24 pt-6 md:px-8"}>
    <header><h1 className="app-t-h1">{w(l, "title")}</h1>
      <p className="app-t-lead mt-2">{w(l, "lead")}</p></header>
    {none ? <EmptyState title={w(l, "empty")} body={w(l, "emptyBody")} />
      : null}
    {products.map((p) => <Group key={p ?? ""} d={d} product={p} l={l}
      acts={acts} />)}
    <Documents d={d} l={l} />
  </main>;
}
