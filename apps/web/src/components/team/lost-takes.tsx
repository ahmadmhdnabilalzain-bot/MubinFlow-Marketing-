// The takes whose result was lost, each with the one press that buys
// one new take.
import { release } from "../../app/team/queue/actions";
import { WORDS } from "../../lib/team-words";
import { say, type Lang } from "../../owner/model";
import type { LostTake } from "../../server/team/lost-takes";
import { Card } from "../app";
import { Submit } from "../client/submit";

export function LostTakes({ all, lang, client }:
  { all: LostTake[] | null; lang: Lang; client: string }) {
  if (all === null) {
    return <p role="alert" data-testid="takes-failed"
      className="app-t-body mt-6 text-app-bad">
      {say(WORDS.failed, lang)}</p>;
  }
  const list = all.filter((t) => !client || t.client === client);
  if (list.length === 0) return null;
  return <div className="mt-6 grid gap-4">{list.map((t) =>
    <Card key={`${t.client}/${t.subject}`} data-testid="lost-take">
      <h2 className="app-t-h3">{say(WORDS.lostTake, lang)}</h2>
      <p className="app-t-small mt-1 flex flex-wrap gap-x-3">
        <span>{say(WORDS.client, lang)}: <bdi>{t.client}</bdi></span>
        <time dir="ltr" dateTime={t.at}>
          {t.at.slice(0, 16).replace("T", " ")}</time></p>
      <form action={release} className="mt-4">
        <input type="hidden" name="client" value={t.client} />
        <input type="hidden" name="subject" value={t.subject} />
        <input type="hidden" name="round" value={t.round} />
        <Submit>{say(WORDS.buyTake, lang)}</Submit></form>
    </Card>)}</div>;
}
