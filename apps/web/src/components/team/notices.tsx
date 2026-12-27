// The team's unread notices, each a link to its row on the queue.
import Link from "next/link";
import { ago, WORDS } from "../../lib/team-words";
import { say, type Lang } from "../../owner/model";
import type { Notice } from "../../server/team/notices";

export function Notices({ all, lang }: { all: Notice[]; lang: Lang }) {
  if (all.length === 0) return null;
  return <section className="mt-6 grid gap-2" data-testid="notices">
    <h2 className="app-t-h2">{say(WORDS.notices, lang)}</h2>
    {all.map((n) => <Link key={n.id} data-testid="notice"
      className="app-focus app-t-body underline"
      href={n.row ? `/team/queue#row-${encodeURIComponent(n.row)}`
        : "/team/queue"}>
      <bdi>{n.client}</bdi>: <bdi>{n.about}</bdi>
      {" "}(<time dateTime={n.at}>{ago(n.at, Date.now(), lang)}</time>)
    </Link>)}
  </section>;
}
