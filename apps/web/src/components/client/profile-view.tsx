// The profile page: the business, then each product as its own part;
// facts first, grouped by what they are about, with a way to add one.
// Documents below. Phone first.
import {
  MARKETING_DOSSIER_AREAS, type MarketingDossier,
} from "@payroll/contract";
import { Plus } from "lucide-react";
import { Button, Card, EmptyState, Textarea } from "../app";
import { Documents } from "./profile-docs";
import { WordGuard } from "./word-guard";
import { Line, w, type Acts, type L } from "./profile-line";

const select = "app-focus min-h-11 w-full rounded-app-control "
  + "bg-app-surface px-3 text-[0.9375rem] text-app-ink "
  + "shadow-app-ring-strong ar:text-[1.0625rem]";

function Add({ product, l, acts }: { product: string | undefined; l: L;
  acts: Acts }) {
  return <details className="group/add">
    <summary className={"app-focus flex min-h-11 cursor-pointer "
      + "list-none items-center gap-2 rounded-app-control text-app-text-2 "
      + "app-t-small hover:text-app-ink "
      + "[&::-webkit-details-marker]:hidden"}>
      <Plus size={16} aria-hidden />{w(l, "add")}</summary>
    <form action={acts.add} className="grid gap-2 pb-3">
      {product ? <input type="hidden" name="product" value={product} />
        : null}
      <select name="area" className={select}
        aria-label={w(l, "addAbout")}>
        {MARKETING_DOSSIER_AREAS.map((a) => <option key={a} value={a}>
          {w(l, `area.${a}`)}</option>)}
      </select>
<<<<<<< HEAD
      <Textarea name="say" dir="auto" required rows={3} maxLength={1200}
        aria-label={w(l, "add")} className="min-h-20" />
||||||| merged common ancestors
      <Textarea name="say" dir="auto" required rows={3}
        aria-label={w(l, "add")} className="min-h-20" />
=======
      <WordGuard>
        <Textarea name="say" dir="auto" required rows={3}
          aria-label={w(l, "add")} className="min-h-20" />
      </WordGuard>
>>>>>>> origin/claude/w-fourth-join
      <Button type="submit" size="sm" className="justify-self-start">
        {w(l, "save")}</Button>
    </form>
  </details>;
}

const liveOf = (d: MarketingDossier, product: string | undefined) =>
  d.facts.filter((f) => f.product === product && !f.replacedBy
    && !f.removedAt);

function Part({ d, product, id, l, acts }: { d: MarketingDossier;
  product: string | undefined; id: string; l: L; acts: Acts }) {
  const live = liveOf(d, product);
  const names = new Map(d.documents.map((x) => [x.id, x.name]));
  const areas = MARKETING_DOSSIER_AREAS.filter((a) =>
    live.some((f) => f.area === a));
  return <section className="grid gap-3" id={id}>
    <h2 className="app-t-h2" dir="auto">{product ?? w(l, "business")}</h2>
    <Card className="divide-y divide-app-line py-1">
      {areas.map((a) => <div key={a}
        className="md:grid md:grid-cols-[10rem_minmax(0,1fr)] md:gap-4">
        <h3 dir="auto" className="app-t-label pt-4 text-app-text-2">
          {w(l, `area.${a}`)}</h3>
        <ul className="m-0 list-none divide-y divide-app-line p-0">
          {live.filter((f) => f.area === a).map((f) => <Line key={f.id}
            f={f} l={l} acts={acts} names={names}
            was={d.facts.filter((o) => o.replacedBy === f.id)} />)}
        </ul></div>)}
      <Add product={product} l={l} acts={acts} />
    </Card>
  </section>;
}

function Jump({ parts }: { parts: [string, string][] }) {
  return <nav className="-mx-1 flex flex-wrap gap-1">
    {parts.map(([id, label]) => <a key={id} href={`#${id}`} dir="auto"
      className={"app-focus flex min-h-11 items-center rounded-full px-3 "
        + "app-t-small shadow-app-ring hover:bg-app-sunken md:min-h-8"}>
      {label}</a>)}
  </nav>;
}

export function ProfileView({ profile: d, l, ...acts }:
  { profile: MarketingDossier; l: L } & Acts) {
  const parts = [undefined, ...d.products].filter((p) =>
    p === undefined || liveOf(d, p).length > 0);
  const none = !d.facts.some((f) => !f.removedAt)
    && !d.documents.some((x) => !x.removedAt);
  return <div data-testid="profile-page" className={"app-scope mx-auto "
    + "grid max-w-3xl gap-8 px-4 pb-24 pt-6 md:px-8"}>
    <header><h1 className="app-t-h1">{w(l, "title")}</h1>
      <p dir="auto" className="app-t-lead mt-2">{w(l, "lead")}</p></header>
    {parts.length > 1 ? <Jump parts={parts.map((p, i) =>
      [`part-${i}`, p ?? w(l, "business")])} /> : null}
    {none ? <EmptyState title={w(l, "empty")} body={w(l, "emptyBody")} />
      : null}
    {parts.map((p, i) => <Part key={p ?? ""} d={d} product={p}
      id={`part-${i}`} l={l} acts={acts} />)}
    <Documents d={d} l={l} acts={acts} />
  </div>;
}
