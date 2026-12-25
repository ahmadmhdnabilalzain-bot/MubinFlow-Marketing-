// The website film's script on the job page (4xa): the social script's
// own screen, one script, answered before the film is made.
import { Card } from "../app";
import type { ScriptCard } from "../../server/data/mine-film";
import { Script } from "./month-plan";

type Send = (f: FormData) => Promise<void>;

export function JobFilmScript({ job, card, lang, approve, edit }: {
  job: string; card: ScriptCard; lang: "en" | "ar"; approve: Send;
  edit: Send }) {
  // a change being written shows the script with nothing to press
  if (card.status === "changing") return null;
  const approved = card.status === "approved";
  return <Card className="grid gap-2" data-testid="film-script">
    {!approved && !card.canAct ? <p dir="auto"
      className="app-t-body whitespace-pre-line">{card.text}</p>
      : <Script p={{ id: String(card.n), scripting: { openedAt: "",
      deadline: "", edits: card.n - 1, text: { en: card.text,
        ar: card.text },
      status: approved ? "approved" : "open" } }} order={job} l={lang}
      approve={approve} edit={edit} />}
  </Card>;
}
