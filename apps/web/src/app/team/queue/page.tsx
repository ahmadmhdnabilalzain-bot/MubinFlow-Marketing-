import Link from "next/link";
import { Item } from "../../../components/team/item";
import { Notices } from "../../../components/team/notices";
import { OpenRows } from "../../../components/team/open-rows";
import { LostTakes } from "../../../components/team/lost-takes";
import { Button, EmptyState } from "../../../components/app";
import { Select } from "../../../components/client/select";
import { REFUSED, WORDS } from "../../../lib/team-words";
import { say } from "../../../owner/model";
import { screenLang } from "../../../server/owner/page";
import { personOf, requireTeam } from "../../../server/team/access";
import { teamNotices } from "../../../server/team/notices";
import { openRows } from "../../../server/team/open-rows";
import { typedKept } from "../../../server/team/film-typed";
import { lostTakes } from "../../../server/team/lost-takes";
import { refusalKept } from "../../../server/team/refusal";
import { teamQueue } from "../../../server/team/queue";

/** The team's queue: by age, and by client when one is chosen. */
export default async function TeamQueue({ searchParams }:
  { searchParams: Promise<Record<string, string | undefined>> }) {
  const seat = await requireTeam();
  const q = await searchParams;
  const lang = await screenLang();
  const all = await teamQueue(seat);
  const notices = await teamNotices();
  const refusal = q["e"] ? await refusalKept() : null;
  const typed = q["e"] ? await typedKept() : null;
  const closed = q["view"] === "closed";
  const takes = closed ? [] : await lostTakes(seat);
  const rows = closed ? [] : await openRows(seat);
  const list = (all ?? []).filter((i) => closed
    === (i.state === "done" || i.state === "released")
    && (!q["client"] || i.client === q["client"]));
  if (closed) list.reverse();
  const clients = [...new Set([...all ?? [], ...rows ?? []]
    .map((i) => i.client))].sort();
  return <>
    <h1 className="app-t-h1">{say(WORDS.title, lang)}</h1>
    <p className="app-t-lead mt-1">{say(WORDS.lead, lang)}</p>
    <nav className="mt-4 flex gap-2">{(["open", "closed"] as const).map(
      (v) => <Button asChild key={v} size="sm"
        variant={(v === "closed") === closed ? "primary" : "quiet"}>
        <Link href={`/team/queue?view=${v}`}>{say(WORDS[v], lang)}</Link>
      </Button>)}</nav>
    <form className="mt-4 flex flex-wrap items-end gap-2">
      <input type="hidden" name="view" value={closed ? "closed" : "open"} />
      <label className="app-t-label grid gap-1">{say(WORDS.client, lang)}
        <Select name="client" defaultValue={q["client"] ?? ""}>
          <option value="">{say(WORDS.all, lang)}</option>
          {clients.map((c) => <option key={c} value={c}>{c}</option>)}
        </Select></label>
      <Button type="submit" variant="secondary">
        {say(WORDS.apply, lang)}</Button>
    </form>
    {q["e"] && REFUSED[q["e"]] ? <p role="alert"
      className="app-t-small mt-3 text-app-bad">
      {say(REFUSED[q["e"]]!, lang)}
      {refusal ? <span className="block" dir="auto">{refusal.why}</span>
        : null}</p> : null}
    <Notices all={notices} lang={lang} />
    <LostTakes all={takes} lang={lang} client={q["client"] ?? ""} />
    <OpenRows all={rows} lang={lang} client={q["client"] ?? ""}
      refusal={refusal} />
    {all === null ? <p role="alert" data-testid="queue-failed"
      className="app-t-body mt-6 text-app-bad">{say(WORDS.failed, lang)}
    </p> : list.length === 0 ? rows?.length ? null
      : <EmptyState className="mt-6" title={say(
        closed ? WORDS.noneClosed : WORDS.none, lang)} />
      : <div className="mt-6 grid gap-4">{list.map((i) => <Item key={i.id}
        i={i} me={personOf(seat)} lang={lang} from="list"
        typed={typed?.id === i.id ? typed.words : ""} />)}</div>}
  </>;
}
