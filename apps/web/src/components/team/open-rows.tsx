// The agents' open rows, each with its words, client, order and age.
import { ago, WORDS } from "../../lib/team-words";
import { say, type Lang } from "../../owner/model";
import type { OpenRow } from "../../server/team/open-rows";
import { Card } from "../app";

export function OpenRows({ all, lang, client }:
  { all: OpenRow[] | null; lang: Lang; client: string }) {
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
      data-testid="open-row">
      <p className="app-t-body" dir="auto">{r.why}</p>
      {r.words.map((w) => <blockquote key={w} dir="auto"
        className="app-t-body mt-2">{w}</blockquote>)}
      <p className="app-t-small mt-1 flex flex-wrap gap-x-3">
        <span>{say(WORDS.client, lang)}: <bdi>{r.client}</bdi></span>
        {r.order ? <span>{say(WORDS.order, lang)}: <bdi>{r.order}</bdi>
        </span> : null}
        <span>{say(WORDS.toAnswer, lang)}: <bdi>{r.to}</bdi></span>
        <time dateTime={r.at}>{ago(r.at, Date.now(), lang)}</time>
      </p>
    </Card>)}
  </section>;
}
