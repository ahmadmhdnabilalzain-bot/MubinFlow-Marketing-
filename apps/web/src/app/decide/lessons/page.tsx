// The owner's desk for lessons due to be retired: each with why, and one
// button.
import { getLocale } from "next-intl/server";
import { Card, Status } from "../../../components/app";
import { Submit } from "../../../components/client/submit";
import { Shell } from "../../../components/shell";
import { say, type Lang } from "../../../owner/model";
import { NOTES as W } from "../../../owner/notes-words";
import { ownerNotes } from "../../../server/data/owner-notes";
import { requireOwner } from "../../../server/owner/access";
import { retireLessonAct } from "./actions";

export const dynamic = "force-dynamic";

export default async function RetireLessons({ searchParams }: {
  searchParams: Promise<Record<string, string | undefined>> }) {
  const seat = await requireOwner();
  const q = await searchParams;
  const lang: Lang = (await getLocale()) === "ar" ? "ar" : "en";
  const { lessons } = await ownerNotes();
  return <Shell kit seat={seat} home="/decide/lessons"><div
    data-testid="retire-lessons" className={"app-scope mx-auto "
      + "max-w-3xl px-4 pb-24 pt-6 md:px-8"}>
    <h1 className="app-t-h1">{say(W.lessons, lang)}</h1>
    {q["r"] ? <Status tone={q["r"] === "ok" ? "ok" : "warn"}>
      {say(q["r"] === "ok" ? W.done : W.failed, lang)}</Status> : null}
    {lessons.length === 0 ? <p className="app-t-body mt-4">
      {say(W.none, lang)}</p>
      : <div className="mt-6 grid gap-3">{lessons.map((r) => <Card
        key={`${r.client}/${r.id}`} className={
          "flex flex-wrap items-center justify-between gap-3"}>
        <p className="app-t-body m-0 break-words" dir="auto">
          {`${r.client} · ${r.rule} · ${r.why}`}</p>
        <form action={retireLessonAct}>
          <input type="hidden" name="client" value={r.client} />
          <input type="hidden" name="id" value={r.id} />
          <Submit variant="secondary">{say(W.retire, lang)}</Submit>
        </form></Card>)}</div>}
  </div></Shell>;
}
