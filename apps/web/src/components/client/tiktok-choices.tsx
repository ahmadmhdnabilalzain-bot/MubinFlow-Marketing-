// One card for each TikTok post: who can see it, what viewers can do,
// whether it is commercial content, and consent. Nothing is chosen for
// the client. Phone first.
import { Badge, Button, Card } from "../app";
import { appLine } from "../../lib/app-lines";
import type { WaitingPost } from "../../server/data/tiktok-choices";

type L = "en" | "ar";
type Send = (f: FormData) => Promise<void>;
const w = (l: L, k: string, v: Record<string, string> = {}) =>
  appLine("tiktok-choices", k, l, v);
const LEVELS: Record<string, string> = {
  PUBLIC_TO_EVERYONE: "levelPUBLIC",
  MUTUAL_FOLLOW_FRIENDS: "levelMUTUAL",
  FOLLOWER_OF_CREATOR: "levelFOLLOWER", SELF_ONLY: "levelSELF" };
const COMMERCIAL = [["none", "none"], ["brand_organic", "own"],
  ["brand_content", "partner"]] as const;
const ROW = "flex min-h-11 items-center gap-3 app-t-body";

/** The planned time as a UAE date and hour. */
const gulf = (iso: string) => new Date(Date.parse(iso) + 4 * 3_600_000)
  .toISOString().slice(0, 16).replace("T", " ");

function Who({ p, l }: { p: WaitingPost; l: L }) {
  return <label className="grid gap-1 app-t-body">{w(l, "who")}
    <select name="who" required defaultValue={p.choice?.who ?? ""}
      className={"app-focus min-h-11 rounded-md border border-line "
        + "bg-app-surface px-3"}>
      <option value="" disabled>{w(l, "choose")}</option>
      {p.allowed.levels.filter((v) => LEVELS[v]).map((v) =>
        <option key={v} value={v}>{w(l, LEVELS[v]!)}</option>)}
    </select></label>;
}

function Viewers({ p, l }: { p: WaitingPost; l: L }) {
  const kinds = (["comment", "duet", "stitch"] as const)
    .filter((k) => p.allowed[k]);
  if (kinds.length === 0) return null;
  return <fieldset><legend className="app-t-small">{w(l, "viewers")}
  </legend>{kinds.map((k) => <label key={k} className={ROW}>
    <input type="checkbox" name={k} defaultChecked={p.choice?.[k]} />
    {w(l, k)}</label>)}</fieldset>;
}

function Commercial({ p, l }: { p: WaitingPost; l: L }) {
  return <fieldset><legend className="app-t-small">{w(l, "commercial")}
  </legend>{COMMERCIAL.map(([v, k]) => <label key={v} className={ROW}>
    <input type="radio" name="commercial" value={v} required
      defaultChecked={p.choice?.commercial === v} />{w(l, k)}</label>)}
  </fieldset>;
}

function Post({ p, l, save, answer }: { p: WaitingPost; l: L; save: Send;
  answer: string | undefined }) {
  return <Card className="grid gap-3" data-testid="tiktok-post">
    <div className="flex flex-wrap items-center gap-2">
      <Badge>{p.username}</Badge>
      {p.choice ? <Badge tone="ok">{w(l, "chosen")}</Badge> : null}
    </div>
    <p dir="auto" className="app-t-body whitespace-pre-line">{p.caption}</p>
    <p className="app-t-small">{w(l, "when", { when: gulf(p.publishAt) })}</p>
    {answer ? <p role="status" data-testid="answer" className="app-t-body">
      {w(l, answer === "ok" ? "saved" : `failed-${answer}`)}</p> : null}
    <form action={save} className="grid gap-3">
      <input type="hidden" name="order" value={p.order} />
      <input type="hidden" name="piece" value={p.piece} />
      <Who p={p} l={l} /><Viewers p={p} l={l} /><Commercial p={p} l={l} />
      <label className="flex items-start gap-3 app-t-small">
        <input type="checkbox" name="consent" required className="mt-1" />
        <span dir="auto">{w(l, "consent")}</span></label>
      <Button type="submit">{w(l, "save")}</Button>
    </form></Card>;
}

const ANSWERS = ["ok", "who", "commercial", "consent", "no-post"];

export function TiktokChoices({ posts, l, save, answer, about }: {
  posts: WaitingPost[]; l: L; save: Send; answer: string | undefined;
  about: string | undefined }) {
  const said = answer && ANSWERS.includes(answer) ? answer : undefined;
  return <div data-testid="tiktok-choices" className={"app-scope mx-auto "
    + "grid max-w-3xl gap-4 px-4 pb-24 pt-6 md:px-8"}>
    <h1 className="app-t-h1">{w(l, "title")}</h1>
    <p dir="auto" className="app-t-lead">{w(l, "lead")}</p>
    {posts.length === 0 ? <p data-testid="empty">{w(l, "empty")}</p> : null}
    {posts.map((p) => <Post key={`${p.order}/${p.piece}`} p={p} l={l}
      save={save} answer={p.piece === about ? said : undefined} />)}
  </div>;
}
