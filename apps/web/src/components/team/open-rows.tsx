// The agents' open rows, each with its words, client, order and age.
import { ago, CLOSES, PRESSES, WORDS } from "../../lib/team-words";
import { say, type Lang } from "../../owner/model";
import type { OpenRow } from "../../server/team/open-rows";
import type { Refusal } from "../../server/team/refusal";
import { answer } from "../../app/team/queue/actions";
import { Button, Card, Input } from "../app";
import { NoEnterForm } from "./no-enter-form";

export function OpenRows({ all, lang, client, refusal }:
  { all: OpenRow[] | null; lang: Lang; client: string;
    refusal: Refusal | null }) {
  if (all === null) {
    return <p role="alert" data-testid="rows-failed"
      className="app-t-body mt-6 text-app-bad">
      {say(WORDS.failed, lang)}</p>;
  }
  const list = all.filter((r) => !client || r.client === client);
  if (list.length === 0) return null;
  return <section className="mt-6 grid gap-4">
    <h2 className="app-t-h2">{say(WORDS.openRows, lang)}</h2>
    {list.map((r) => <Card key={`${r.client}/${r.subject}`}
      id={`row-${encodeURIComponent(r.subject)}`} data-testid="open-row">
      <p className="app-t-body" dir="auto">{r.why}</p>
      {r.words.map((w) => <blockquote key={w} dir="auto"
        className="app-t-body mt-2">{w}</blockquote>)}
      {r.kind !== "talk-held" ? <p className="app-t-small mt-1">
        {say(CLOSES[r.kind] ?? CLOSES.other!, lang)}</p> : null}
      {r.draft ? <div className="mt-2 grid gap-1" data-testid="draft">
        <p className="app-t-label">{say(WORDS.draft, lang)}</p>
        <p className="app-t-body whitespace-pre-wrap" lang="en" dir="ltr">
          {r.draft.en}</p>
        <p className="app-t-body whitespace-pre-wrap" lang="ar" dir="rtl">
          {r.draft.ar}</p></div> : null}
      {r.said ? <p className="app-t-small mt-2" dir="auto">
        {say(WORDS.saidOnIt, lang)}: {r.said}</p> : null}
      {r.noted.map((n) => <p key={`${n.at}${n.words}`} dir="auto"
        className="app-t-small mt-1">{say(WORDS.noted, lang)}: {n.words}
        {" "}(<bdi>{n.by}</bdi>, <time dateTime={n.at}>
          {ago(n.at, Date.now(), lang)}</time>)</p>)}
      <p className="app-t-small mt-1 flex flex-wrap gap-x-3">
        <span>{say(WORDS.client, lang)}: <bdi>{r.client}</bdi></span>
        {r.order ? <span>{say(WORDS.order, lang)}: <bdi>{r.order}</bdi>
        </span> : null}
        {r.carried ? <span>{say(WORDS.carried, lang)}</span>
          : <span>{say(WORDS.toAnswer, lang)}: <bdi>
            {r.to ?? say(WORDS.aPerson, lang)}</bdi></span>}
        <time dateTime={r.at}>{ago(r.at, Date.now(), lang)}</time>
      </p>
      <RowAnswer row={r} lang={lang}
        typed={refusal?.subject === r.subject ? refusal.words : ""} />
    </Card>)}
  </section>;
}

function RowAnswer({ row, lang, typed }:
  { row: OpenRow; lang: Lang; typed: string }) {
  if (row.presses.length === 0) return null;
  return <NoEnterForm action={answer} className="mt-3 flex flex-wrap gap-2">
    {/* without scripts too: a disabled first button means Enter presses
        nothing in a text field */}
    <button type="submit" disabled hidden aria-hidden />
    <input type="hidden" name="client" value={row.client} />
    <input type="hidden" name="subject" value={row.subject} />
    <input type="hidden" name="key" value={row.key} />
    <input type="hidden" name="seen" value={row.seen} />
    <input type="hidden" name="round" value={row.round} />
    <label className="app-t-label grid w-full gap-1">
      {say(WORDS.reasonLine, lang)}
      <Input name="words" required maxLength={600} dir="auto"
        defaultValue={typed} /></label>
    {row.presses.some((b) => b.press === "done")
      ? <label className="app-t-label grid w-full gap-1">
        {say(WORDS.dailyAed, lang)}
        <Input type="number" name="dailyAed" min={0} step="any" /></label>
      : null}
    {row.both && row.presses.some((b) => b.press === "own-reply")
      ? <label className="app-t-label grid w-full gap-1">
        {say(WORDS.arabicReply, lang)}
        <Input name="arabic" maxLength={600} dir="rtl" lang="ar" /></label>
      : null}
    {row.tells ? <label className="app-t-label grid w-full gap-1">
      {say(WORDS.forClient, lang)}
      <Input name="forClient" maxLength={600} dir="auto" /></label> : null}
    {row.presses.some((b) => b.press === "date")
      ? <label className="app-t-label grid w-full gap-1">
        {say(WORDS.newDate, lang)}
        <Input type="datetime-local" name="date"
          defaultValue={row.offered} /></label> : null}
    {row.stopNoted ? <p className="app-t-small w-full">
      {say(WORDS.stopNoted, lang)}</p> : null}
    {row.presses.map((b) => <Button key={b.press} type="submit" size="sm"
      variant="secondary" name="press" value={b.press}>
      {say(b.press === "settled" && !row.tells ? PRESSES.close
        : PRESSES[b.press], lang)}
      {b.paid ? ` (${say(WORDS.buysOnce, lang)})` : ""}
    </Button>)}
  </NoEnterForm>;
}
