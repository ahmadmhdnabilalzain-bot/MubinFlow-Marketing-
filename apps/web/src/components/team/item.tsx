// One matter of the team's queue: what happened, whose, how old, who
// has it, what can be done, and what was done before.
import Link from "next/link";
import { move } from "../../app/team/queue/actions";
import {
  ACTS, ago, FILM, kindWords, STATES, WORDS,
} from "../../lib/team-words";
import { say, type Lang } from "../../owner/model";
import type { QueueItem } from "../../server/team/queue";
import type { TeamPerson } from "../../server/team/access";
import { Button, Card, Field, Status, Textarea } from "../app";
import { Submit } from "../client/submit";
import { Film } from "./film";

const TONE = { open: "warn", taken: "info", done: "ok",
  released: "neutral" } as const;
const when = (iso: string) => iso.slice(0, 16).replace("T", " ");

const Facts = ({ i, lang }: { i: QueueItem; lang: Lang }) =>
  <p className="app-t-small mt-1 flex flex-wrap gap-x-3">
    <span>{say(WORDS.client, lang)}: <bdi>{i.client}</bdi></span>
    {i.order ? <span>{say(WORDS.order, lang)}: <bdi>{i.order}</bdi></span>
      : null}
    {i.piece ? <span>{say(WORDS.piece, lang)}: <bdi>{i.piece}</bdi></span>
      : null}
    <time dateTime={i.at}>{ago(i.at, Date.now(), lang)}</time>
  </p>;

/** A matter about a row is answered on the row, never marked done: its
 * key ends in the row's subject (a row-waits key names the kind first). */
const rowOf = (i: QueueItem) =>
  ["row-waits", "reply-waits", "tried-three-times"].includes(i.kind)
    ? i.id.split("/").slice(i.kind === "row-waits" ? 3 : 2).join("/") : null;

function Moves({ i, me, lang, from }: { i: QueueItem; me: TeamPerson;
  lang: Lang; from: string }) {
  const mine = i.takenBy?.id === me.id;
  // a film is answered by watching it, and some matters close only by
  // themselves: neither is marked done
  const noDone = i.kind === "film-unwatched" || i.closesItself;
  const free = !i.takenBy || mine;
  const row = rowOf(i);
  const field = `note-${i.id.replace(/\W+/g, "-")}`;
  return <form action={move} className="mt-4 grid gap-3">
    <input type="hidden" name="id" value={i.id} />
    <input type="hidden" name="at" value={i.at} />
    <input type="hidden" name="from" value={from} />
    {row ? <Link data-testid="to-row" className="app-focus underline"
      href={`/team/queue#row-${encodeURIComponent(row)}`}>
      {say(WORDS.toRow, lang)}</Link> : null}
    {free && !noDone && !row
      ? <Field id={field} label={say(WORDS.note, lang)}>
      <Textarea name="note" dir="auto" maxLength={500} /></Field> : null}
    <div className="flex flex-wrap gap-2">
      {!i.takenBy ? <Submit name="move" value="take">
        {say(WORDS.take, lang)}</Submit> : null}
      {free && !noDone && !row ? <Submit name="move" value="done"
        variant="secondary">
        {say(WORDS.done, lang)}</Submit> : null}
      {i.takenBy && (mine || me.owner) ? <Submit name="move"
        value="give-back" variant="quiet">{say(WORDS.giveBack, lang)}
      </Submit> : null}
    </div>
  </form>;
}

export function Item({ i, me, lang, from, open, typed, children }: {
  i: QueueItem; me: TeamPerson; lang: Lang; from: string;
  open?: boolean; typed?: string; children?: React.ReactNode }) {
  const live = i.state === "open" || i.state === "taken";
  return <Card data-testid="queue-item" data-state={i.state}>
    <div className="flex flex-wrap items-start justify-between gap-3">
      <h2 className="app-t-h3 min-w-0">{i.turned ? say(FILM.turned, lang)
        : kindWords(i.kind, lang)}</h2>
      <Status tone={TONE[i.state]}>{say(STATES[i.state]!, lang)}
        {i.takenBy && i.state === "taken"
          ? <bdi className="ms-1">{i.takenBy.name}</bdi> : null}</Status>
    </div>
    <Facts i={i} lang={lang} />
    {i.reasons.length ? <div className="mt-3">
      <h3 className="app-t-label">{say(WORDS.recorded, lang)}</h3>
      <ul className="app-t-small mt-1">{i.reasons.map((r) =>
        <li key={r} dir="auto" className="break-words">{r}</li>)}</ul>
    </div> : null}
    {children}
    {i.film && live
      ? <Film i={i} lang={lang} typed={typed ?? ""} /> : null}
    {open ? null : <Button asChild variant="quiet" size="sm"
      className="-ms-3 mt-2"><Link data-testid="open-item"
        href={`/team/queue/item?id=${encodeURIComponent(i.id)}`}>
        {say(WORDS.view, lang)}</Link></Button>}
    {live ? <Moves i={i} me={me} lang={lang} from={from} /> : null}
    {i.log.length ? <div className="mt-4" data-testid="history">
      <h3 className="app-t-label">{say(WORDS.history, lang)}</h3>
      <ul className="app-t-small mt-1 grid gap-1">{i.log.map((e) =>
        <li key={`${e.at}-${e.by}-${e.act}`} className="break-words">
          <time dir="ltr" dateTime={e.at}>{when(e.at)}</time>{" "}
          <bdi>{e.name}</bdi> {say(ACTS[e.act]!, lang)}
          {e.note ? <> — <bdi>{e.note}</bdi></> : null}</li>)}</ul>
    </div> : null}
  </Card>;
}
