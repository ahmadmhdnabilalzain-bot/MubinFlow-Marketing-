// One line of the client's profile: the fact first, its source in small
// grey under it, and what can be done with it behind one quiet control
// that shows on hover, focus or tap.
import type { MarketingDossierFact } from "@payroll/contract";
import { MoreHorizontal } from "lucide-react";
import { Badge, Button, Textarea } from "../app";
import { WordGuard } from "./word-guard";
import { appLine } from "../../lib/app-lines";
import { day as dayLabel } from "../../lib/format";

export type L = "en" | "ar";
export type Send = (f: FormData) => Promise<void>;
export type Acts = { remove: Send; confirm: Send; change: Send;
  add: Send; removeDocument: Send };
export const w = (l: L, k: string, v: Record<string, string> = {}) =>
  appLine("profile", k, l, v);

export const andList = (l: L, names: readonly string[]) =>
  new Intl.ListFormat(l, { type: "conjunction" }).format(names);

type Source = MarketingDossierFact["source"];
const from = (l: L, s: Source, at: string,
  names: ReadonlyMap<string, string>) => w(l, `from.${s.kind}`, {
  ref: (names.get(s.ref) ?? s.ref).replace(/^https?:\/\//, ""),
  day: dayLabel(l, at.slice(0, 10)) })
  + (s.page ? ` · ${w(l, "page", { page: s.page })}` : "");

/** A row's one control: hidden on a desktop with a pointer until the
 * row is reached, always there on a phone and for the keyboard. */
export function More({ label, children }: { label: string;
  children: React.ReactNode }) {
  return <details className={"group/more col-start-2 row-start-1 "
    + "open:col-span-2 open:col-start-1 open:row-start-2"}>
    <summary aria-label={label} title={label} className={"app-focus "
      + "ms-auto flex size-11 cursor-pointer list-none items-center "
      + "justify-center rounded-app-control text-app-text-3 "
      + "hover:bg-app-sunken hover:text-app-ink md:size-9 "
      + "group-open/more:bg-app-sunken group-open/more:text-app-ink "
      + "[@media(hover:hover)]:md:opacity-0 group-hover:opacity-100! "
      + "group-focus-within:opacity-100! group-open/more:opacity-100! "
      + "[&::-webkit-details-marker]:hidden"}>
      <MoreHorizontal size={18} aria-hidden /></summary>
    <div className="mt-2 grid gap-3">{children}</div>
  </details>;
}

function Edit({ f, l, acts }: { f: MarketingDossierFact; l: L;
  acts: Acts }) {
  return <>
    <form action={acts.change} className="grid gap-2">
      <input type="hidden" name="id" value={f.id} />
<<<<<<< HEAD
      <Textarea name="say" defaultValue={f.say} dir="auto" required
        rows={3} maxLength={4000} aria-label={w(l, "change")}
        className="min-h-20" />
||||||| merged common ancestors
      <Textarea name="say" defaultValue={f.say} dir="auto" required
        rows={3} aria-label={w(l, "change")}
        className="min-h-20" />
=======
      <WordGuard>
        <Textarea name="say" defaultValue={f.say} dir="auto" required
          rows={3} aria-label={w(l, "change")}
          className="min-h-20" />
      </WordGuard>
>>>>>>> origin/claude/w-fourth-join
      <Button type="submit" size="sm" className="justify-self-start">
        {w(l, "save")}</Button>
    </form>
    <form action={acts.remove}>
      <input type="hidden" name="id" value={f.id} />
      <Button type="submit" variant="danger" size="sm">
        {w(l, "remove")}</Button>
    </form>
  </>;
}

export function Line({ f, was, l, acts, names }: {
  f: MarketingDossierFact; was: MarketingDossierFact[]; l: L;
  acts: Acts; names: ReadonlyMap<string, string> }) {
  return <li data-testid="profile-line" className={"group grid "
    + "grid-cols-[minmax(0,1fr)_auto] items-start gap-x-2 py-3"}>
    <div className="col-start-1 row-start-1 min-w-0">
      <p dir="auto" className="app-t-body break-words">{f.say}</p>
      <p dir="auto" className="app-t-small mt-0.5 break-words
        text-app-text-3">
        {f.products ? `${w(l, "both",
          { names: andList(l, f.products) })}\u00a0·\u00a0` : ""}
        {from(l, f.source, f.at, names)}
        {f.also ? ` · ${w(l, "also", { n: String(f.also.length) })}`
          : ""}</p>
      {f.unconfirmed ? <form action={acts.confirm}
        className="mt-2 flex flex-wrap items-center gap-2">
        <input type="hidden" name="id" value={f.id} />
        <Badge tone="warn">{w(l, "unsure")}</Badge>
        <Button type="submit" size="sm">{w(l, "right")}</Button>
      </form> : null}
    </div>
    <More label={`${w(l, "change")}: ${f.say.slice(0, 80)}`}>
      <Edit f={f} l={l} acts={acts} />
      {(f.also ?? []).map((s, i) => <p key={i} dir="auto"
        className="app-t-small break-words">
        {from(l, s, f.at, names)}</p>)}
      {was.map((o) => <p key={o.id} dir="auto"
        className="app-t-small break-words">
        {w(l, "before", { words: o.say })}</p>)}
    </More>
  </li>;
}
