// The month as the client reads it (LEDGER 4wm): a calendar of the
// days with a post, then the list of every post with its picture,
// carousel or video, its caption in both languages, hashtags,
// platform, date and time, and approve or change. Phone first. Every
// word comes from the `social` group of the client store, in the
// reader's language (English where its Arabic is held, 4wa).
import { Badge, Button, Card, Textarea } from "../app";
import { appLine } from "../../lib/app-lines";
import { withBase } from "../../lib/base-path";
import { day as dayLabel } from "../../lib/format";
import type { Month } from "../../server/social-view";
import { DirectionPick } from "./direction-pick";
import { MonthPlan } from "./month-plan";
import type { PieceState } from "@payroll/marketing-worker-service";
import { WordGuard }
  from "./word-guard";

type L = "en" | "ar";
const FILM = /\.(mp4|webm)$/i;
const TONE = { waiting: "mark", approved: "ok", revising: "info",
  held: "neutral" } as const;
const NAMES: Record<string, string> = { instagram: "Instagram",
  tiktok: "TikTok", facebook: "Facebook", linkedin: "LinkedIn", x: "X",
  youtube: "YouTube", snapchat: "Snapchat", pinterest: "Pinterest",
  threads: "Threads" };
const w = (l: L, k: string, v: Record<string, string | number> = {}) =>
  appLine("social", `month.${k}`, l, v);
const url = (order: string, id: string, n: number) => withBase(
  `/client/messages/piece/${encodeURIComponent(order)}/${
    encodeURIComponent(id)}?n=${n}`);

function Media({ p, order, l }: { p: PieceState; order: string; l: L }) {
  const film = p.files.findIndex((f) => FILM.test(f));
  if (film >= 0) return <video controls playsInline preload="metadata"
    src={url(order, p.id, film)} aria-label={w(l, "film")}
    className={"aspect-[9/16] max-h-[28rem] w-full rounded-app-card "
      + "bg-app-sunken object-cover"} />;
  const many = p.kind === "carousel" && p.files.length > 1;
  const img = (_f: string, i: number) =>
    // eslint-disable-next-line @next/next/no-img-element
    <img key={i} src={url(order, p.id, i)} width={720} height={900}
      alt={(p.caption.en ?? p.caption.ar ?? "").slice(0, 80)}
      className={"aspect-[4/5] w-full "
        + "shrink-0 snap-center rounded-app-card bg-app-sunken "
        + "object-cover"} />;
  return many ? <div role="group" className={"flex snap-x "
    + "snap-mandatory gap-2 overflow-x-auto"}>{p.files.map(img)}</div>
    : img(p.files[0] ?? "", 0);
}

/** What happens to a post with no answer, in the client's own hours; a
 * record from before the setting was kept waits for their answer. */
function Lead({ month, l }: { month: Month; l: L }) {
  const hours = month.answerHours;
  return <p className="app-t-lead" data-testid="lead">
    {typeof hours === "number" ? w(l, "lead", { hours })
      : w(l, "lead-wait")}</p>;
}

function Calendar({ month, l }: { month: Month; l: L }) {
  const by = new Map<string, PieceState[]>();
  for (const p of month.pieces) by.set(p.day, [...by.get(p.day) ?? [], p]);
  const first = month.firstDay ?? month.pieces[0]?.day;
  if (!first) return null;
  const start = Date.parse(`${first}T00:00:00Z`);
  const days = Array.from({ length: 28 }, (_x, i) =>
    new Date(start + i * 86_400_000).toISOString().slice(0, 10));
  return <Card data-testid="month-calendar">
    <h2 className="app-t-h3">{w(l, "calendar")}</h2>
    <p className="app-t-small mt-1">{w(l, "help")}</p>
    <ol className="mt-3 grid grid-cols-7 gap-1 text-center" dir="ltr">
      {days.map((d) => { const ps = by.get(d) ?? [];
        return <li key={d} className={"min-h-14 rounded-lg p-1 text-xs "
          + (ps.length ? "bg-app-sunken font-medium" : "text-app-ink-3")}>
          <span>{Number(d.slice(8))}</span>
          <span className="mt-1 flex flex-wrap justify-center gap-0.5">
            {ps.map((p) => <a key={p.id} href={`#piece-${p.id}`}
              aria-label={`${NAMES[p.platform] ?? p.platform} ${p.time ?? ""}`}
              className={"app-focus grid size-5 place-items-center "
                + "rounded-full bg-app-ink text-[10px] text-white"}>
              {(NAMES[p.platform] ?? p.platform)[0]}</a>)}</span>
        </li>; })}
    </ol></Card>;
}

function Post({ p, order, l, approve, comment, said }: { p: PieceState;
  order: string; l: L; said?: React.ReactNode;
  approve: (f: FormData) => Promise<void>;
  comment: (f: FormData) => Promise<void> }) {
  const hidden = <><input type="hidden" name="order" value={order} />
    <input type="hidden" name="piece" value={p.id} /></>;
  return <Card id={`piece-${p.id}`} className="grid content-start gap-3"
    data-testid="month-piece">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h3 className="app-t-h3">{NAMES[p.platform] ?? p.platform}</h3>
      <Badge tone={TONE[p.status]}>{w(l, `status.${p.status}`)}</Badge>
    </div>
    {said}
    <p className="app-t-small" data-testid="slot">{w(l, "at", {
      day: dayLabel(l, p.day), time: p.time ?? "" })}</p>
    {p.timeSource ? <p className="app-t-small" data-testid="time-source">
      {w(l, `time.${p.timeSource === "default" ? "default"
        : "insights"}`)}</p> : null}
    <Media p={p} order={order} l={l} />
    {p.standIn ? <p className="app-t-small">{w(l, "standin")}</p> : null}
    {p.caption.en ? <p dir="ltr" lang="en"
      className="app-t-body whitespace-pre-line">
      {p.caption.en}</p> : null}
    {p.caption.ar ? <p dir="rtl" lang="ar"
      className="app-t-body whitespace-pre-line">
      {p.caption.ar}</p> : null}
    {p.hashtags?.length ? <p dir="auto" className="app-t-small"
      aria-label={w(l, "hashtags")} data-testid="hashtags">
      {p.hashtags.join(" ")}</p> : null}
    <p className="app-t-small">{w(l, "story")}</p>
    {p.answers?.length ? <ul className="grid gap-1" data-testid="replies">
      {p.answers.map((r, i) => <li key={i} dir="auto"
        className="app-t-small">{r[l]}</li>)}</ul> : null}
    {p.moved ? <p className="app-t-small" role="status">
      {w(l, "moved")}</p> : null}
    {p.status === "waiting" ? <div className={
      "grid gap-3 border-t border-app-line pt-3"}>
      <form action={approve}>{hidden}<Button type="submit" block
        data-testid="approve-piece">{w(l, "approve")}</Button></form>
      <form action={comment} className="grid gap-2">{hidden}
        <label htmlFor={`c-${p.id}`} className="app-t-label">
          {w(l, "change")}</label>
        <WordGuard kind="other">
          <Textarea id={`c-${p.id}`} name="text" dir="auto" required
            />
        </WordGuard>
        <Button type="submit" variant="secondary" block
          data-testid="change-piece">{w(l, "send")}</Button></form>
    </div> : null}
  </Card>;
}

/** The note of the last act, beside the post it was about. */
export type Said = { piece?: string | undefined; node: React.ReactNode };

export function MonthView({ order, month, lang, at, approve, comment,
  approveScript, editScript, pick, said }: {
  order: string; month: Month; lang: L; at: string; said?: Said;
  approve: (f: FormData) => Promise<void>;
  comment: (f: FormData) => Promise<void>;
  approveScript: (f: FormData) => Promise<void>;
  editScript: (f: FormData) => Promise<void>;
  pick: (f: FormData) => Promise<void> }) {
  const shown = month.pieces.filter((p) => p.shownAt);
  const by = (i: string) => new Intl.DateTimeFormat(lang === "ar"
    ? "ar-AE-u-nu-latn" : "en-GB", { timeZone: "Asia/Dubai",
    day: "numeric", month: "short", hour: "2-digit", minute: "2-digit",
    hour12: false }).format(new Date(i));
  const m = month.making;
  const here = (p: PieceState) => said?.piece === p.id;
  const placed = month.pieces.some(here);
  return <div data-testid="month" data-now={at} className={"app-scope "
    + "mx-auto grid max-w-3xl gap-4 px-4 pb-24 pt-6 md:px-8"}>
    <h1 className="app-t-h1">{w(lang, "title")}</h1>
    {month.direction && !month.direction.chosen ? null
      : <Lead month={month} l={lang} />}
    {said && !placed ? said.node : null}
    {month.direction ? <DirectionPick d={month.direction} order={order}
      l={lang} pick={pick} /> : null}
    <p><a className="app-focus app-t-small underline"
      href={withBase("/client/learnt")}>{w(lang, "learnt")}</a></p>
    {m && !m.shownAt ? <Card role="status" data-testid="progress">
      <p>{w(lang, "progress", { made: m.made, total: m.total })}</p>
      <p className="app-t-small mt-1">{w(lang, "deadline",
        { by: by(m.deadline) })}</p></Card> : null}
    {month.pieces.filter((p) => p.blocked).map((p) =>
      <Card key={p.id} role="status" data-testid="held-piece">
        <p>{`${dayLabel(lang, p.day)}: ${w(lang, "status.held")}`}</p>
      </Card>)}
    <MonthPlan month={month} order={order} l={lang} at={at}
      approve={approveScript} edit={editScript} said={said} />
    {shown.length === 0
      ? month.direction && !month.direction.chosen ? null
        : <p data-testid="empty">{w(lang, "empty")}</p>
      : <>
        <Calendar month={{ ...month, pieces: shown }} l={lang} />
        <h2 className="app-t-h2">{w(lang, "list")}</h2>
        <div className="grid gap-4 md:grid-cols-2" data-testid="month-list">
          {[...shown].sort((a, b) => (a.publishAt ?? a.day)
            .localeCompare(b.publishAt ?? b.day)).map((p) =>
            <Post key={p.id} p={p} order={order} l={lang}
              said={here(p) ? said?.node : null}
              approve={approve} comment={comment} />)}</div></>}
  </div>;
}
