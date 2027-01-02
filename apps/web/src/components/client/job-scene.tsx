// The scene chat on the job page (LEDGER 4rl, 4lc): the client says in
// words what to change in the moving scene, reads it said back, and
// answers yes. The turns are the scene-chat record's; a confirmed
// request is one of the two rounds, shown by the changes card above.
import type { Locale } from "../../i18n/config";
import { sceneWords } from "../../lib/scene-words";
import type { SceneCard } from "../../server/data/mine-scene";
import { Card, CardHeader } from "../app";
import { LiveTalk } from "./live-talk";
import { SentFiles } from "./sent-files";
import type { DeskView } from "../../server/chat-desk";
import type { Typed } from "../../server/job-typed";

const QUIET: DeskView = { version: 0, busy: false, quiet: false,
  step: null, extras: [] };

export function JobScene({ job, card, lang, live = QUIET, typed }: {
  job: string; card: SceneCard; lang: Locale;
  live?: DeskView | undefined; typed?: Typed | undefined }) {
  if (!card.open) return null;
  const w = sceneWords(lang);
  return <Card data-testid="scene-chat">
    <CardHeader level={2} title={w.title} hint={w.hint} />
    {card.turns.length === 0 ? <p className="app-t-small"
      data-testid="scene-none">{w.none}</p>
      : <ol className="m-0 grid list-none gap-2.5 p-0">
        {card.turns.map((t, i) => <li key={i} data-testid="scene-turn"
          data-from={t.from} className={"rounded-app-control p-3.5 "
            + (t.from === "client" ? "bg-app-sunken" : "bg-app-ok-wash")}>
          <span className="app-t-label">
            {t.from === "client" ? w.you : w.us}</span>
          <p className="app-t-body mt-1" dir="auto">{t.text}</p>
          <SentFiles names={t.files} />
        </li>)}</ol>}
    {card.pending ? <p className="app-t-label mt-3"
      data-testid="scene-waiting">{w.waiting}</p> : null}
    <p className="app-t-small mt-3">{w.round}</p>
    <LiveTalk talk={`scene:${job}`} first={live} page={lang}
      compose={card.canSay && card.left > 0} button={w.send}
      initial={typed?.words}
      field={{ label: w.label, inputId: "scene-words" }} />
  </Card>;
}
