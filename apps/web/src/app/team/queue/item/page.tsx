import Link from "next/link";
import { Submit } from "../../../../components/client/submit";
import { Item } from "../../../../components/team/item";
import { Button, EmptyState } from "../../../../components/app";
import { REFUSED, WORDS } from "../../../../lib/team-words";
import { say, type Lang } from "../../../../owner/model";
import { screenLang } from "../../../../server/owner/page";
import { personOf, requireTeam } from "../../../../server/team/access";
import { retryLaunch } from "../actions";
import { teamItem, teamLaunchHeld, teamHeldWhy, type QueueDetail } from
  "../../../../server/team/queue";

function About({ d, lang }: { d: QueueDetail; lang: Lang }) {
  const p = d.piece;
  return <>{p ? <dl className="app-t-small mt-3 grid gap-1"
    data-testid="piece">
    {([[WORDS.platform, p.platform], [WORDS.day, p.day],
      [WORDS.caption, p.caption[lang] || p.caption.en]] as const).map(
      ([k, v]) => <div key={k.en} className="flex flex-wrap gap-2">
        <dt className="app-t-label">{say(k, lang)}</dt>
        <dd dir="auto" className="min-w-0 break-words">{v}</dd></div>)}
  </dl> : null}
  {d.comment ? <div className="mt-3" data-testid="comment">
    <h3 className="app-t-label">{say(WORDS.comment, lang)}</h3>
    <p dir="auto" className="app-t-body mt-1 break-words">{d.comment}</p>
  </div> : null}</>;
}

/** One matter, with the piece or the words it is about. */
export default async function TeamItem({ searchParams }:
  { searchParams: Promise<Record<string, string | undefined>> }) {
  const seat = await requireTeam();
  const q = await searchParams;
  const lang = await screenLang();
  const me = personOf(seat);
  const d = await teamItem(seat, q["id"] ?? "");
  const held = d && d !== "failed" && d.item.kind === "launch-stuck"
    && d.item.order
    ? await teamLaunchHeld(seat, d.item.client, d.item.order) : false;
  const why = held && d && d !== "failed" && d.item.order
    ? await teamHeldWhy(seat, d.item.client, d.item.order) : null;
  return <>
    <Button asChild variant="quiet" size="sm" className="-ms-3 mb-3">
      <Link href="/team/queue">{say(WORDS.back, lang)}</Link></Button>
    <h1 className="sr-only">{say(WORDS.title, lang)}</h1>
    {q["e"] && REFUSED[q["e"]] ? <p role="alert"
      className="app-t-small mb-3 text-app-bad">
      {say(REFUSED[q["e"]]!, lang)}</p> : null}
    {d === "failed" ? <p role="alert" data-testid="item-failed"
      className="app-t-body text-app-bad">{say(WORDS.failed, lang)}</p>
      : d ? <Item i={d.item} me={me} lang={lang} from="item" open>
      <About d={d} lang={lang} />
      {held ? <form action={retryLaunch} className="mt-3"
        data-testid="retry-launch">
        <input type="hidden" name="id" value={d.item.id} />
        <input type="hidden" name="client" value={d.item.client} />
        <input type="hidden" name="order" value={d.item.order!} />
        {why ? <p className="app-t-small mb-2" lang="en" dir="ltr">
          {why}</p> : <p className="app-t-small mb-2">
          {say(WORDS.retryLaunchWhy, lang)}</p>}
        <Submit variant="secondary">{say(WORDS.retryLaunch, lang)}
        </Submit></form> : null}
      {me.owner && d.item.order ? <Button asChild variant="quiet"
        size="sm" className="-ms-3 mt-2"><Link
          href={`/owner/orders/${encodeURIComponent(d.item.order)}`}>
          {say(WORDS.owner, lang)}</Link></Button> : null}
    </Item> : <EmptyState title={say(WORDS.gone, lang)} />}
  </>;
}
