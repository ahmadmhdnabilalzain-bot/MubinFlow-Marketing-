// The film a team member watches, and the two answers it takes.
import { FILM } from "../../lib/team-words";
import { withBase } from "../../lib/base-path";
import { say, type Lang } from "../../owner/model";
import type { QueueItem } from "../../server/team/queue";
import { film } from "../../app/team/queue/actions";
import { Button, Input } from "../app";

const src = (client: string, ref: string) => withBase(
  `/api/file/${encodeURIComponent(client)}/${ref.split("/")
    .map(encodeURIComponent).join("/")}`);

export function Film({ i, lang, typed }:
  { i: QueueItem; lang: Lang; typed: string }) {
  const f = i.film!;
  const video = "sha" in f
    ? withBase(`/api/team-film?id=${encodeURIComponent(i.id)}`)
    : src(i.client, f.file);
  return <div className="mt-3" data-testid="film">
    <video controls playsInline preload="metadata"
      src={video} aria-label={say(FILM.film, lang)}
      className="max-h-96 w-full bg-ink" />
    <form action={film} className="mt-3 flex flex-wrap gap-2">
      {/* Enter presses a form's first button: a disabled one first means
          Enter presses nothing */}
      <button type="submit" disabled hidden aria-hidden />
      <input type="hidden" name="id" value={i.id} />
      <input type="hidden" name="client" value={i.client} />
      {"sha" in f ? null : <>
        <input type="hidden" name="action" value={f.action} />
        <input type="hidden" name="version" value={f.version} />
        <input type="hidden" name="file" value={f.file} />
      </>}
      <label className="app-t-label grid w-full gap-1">
        {say(FILM.words, lang)}
        <Input name="words" maxLength={600} dir="auto"
          defaultValue={typed} /></label>
      <Button type="submit" size="sm" name="press" value="goes-on">
        {say(FILM.goesOn, lang)}</Button>
      <Button type="submit" size="sm" variant="secondary" name="press"
        value="not-good">{say(FILM.notGood, lang)}</Button>
    </form>
  </div>;
}
