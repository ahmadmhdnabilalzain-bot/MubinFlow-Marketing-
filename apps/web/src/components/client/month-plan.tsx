// The month plan as the client reads it on payment (LEDGER 4xa): every
// post with its day, time, hook, caption and hashtags, and, for each
// video, its script to approve or edit within 2 UAE working days. A
// video is made only after its script is approved. Words come from the
// `social` group of the client store.
import { Badge, Button, Card, Textarea } from "../app";
import { appLine } from "../../lib/app-lines";
import { day as dayLabel } from "../../lib/format";
import type { Month } from "../../server/social-view";
import type { PieceState } from "@payroll/marketing-worker-service";
import { WordGuard }
  from "./word-guard";

type L = "en" | "ar";
type Send = (f: FormData) => Promise<void>;
const w = (l: L, k: string, v: Record<string, string | number> = {}) =>
  appLine("social", `month.${k}`, l, v);

/** One script to read, approve or change; the website film uses it too. */
export function Script({ p, order, l, approve, edit }: {
  p: Pick<PieceState, "id" | "scripting">; order: string; l: L;
  approve: Send; edit: Send }) {
  const s = p.scripting!;
  const hidden = <><input type="hidden" name="order" value={order} />
    <input type="hidden" name="piece" value={p.id} /></>;
  return <div className="grid gap-2 border-t border-app-line pt-3"
    data-testid="script">
    <p className="app-t-label">{w(l, "script.label")}</p>
    <p dir="auto" className="app-t-body whitespace-pre-line">
      {s.text.en}</p>
    {s.returned?.length ? <p role="status" className="app-t-small">
      {w(l, "script.returned", { why: s.returned.join("; ") })}</p> : null}
    {s.status === "approved"
      ? <Badge tone="ok">{w(l, s.by === "silence" ? "script.silence"
        : "script.approved")}</Badge>
      : <>
        <form action={approve}>{hidden}<Button type="submit" block
          data-testid="approve-script">{w(l, "script.approve")}</Button>
        </form>
        <form action={edit} className="grid gap-2">{hidden}
          <label htmlFor={`s-${p.id}`} className="app-t-label">
            {w(l, "script.edit")}</label>
          <WordGuard kind="script">
            <Textarea id={`s-${p.id}`} name="text" dir="auto" required
              defaultValue={s.text.en} />
          </WordGuard>
          <Button type="submit" variant="secondary" block
            data-testid="edit-script">{w(l, "script.send")}</Button>
        </form></>}
  </div>;
}

/** The plan: the posts not yet shown for review, with their scripts. */
export function MonthPlan({ month, order, l, at, approve, edit, said }: {
  month: Month; order: string; l: L; at: string; approve: Send;
  edit: Send; said?: { piece?: string | undefined;
    node: React.ReactNode } | undefined }) {
  const plan = month.pieces.filter((p) => !p.shownAt).sort((a, b) =>
    (a.publishAt ?? a.day).localeCompare(b.publishAt ?? b.day));
  if (plan.length === 0) return null;
  // only where silence may approve a script is a closing time stated
  const by = typeof month.answerHours === "number" && month.scripts
    && new Intl.DateTimeFormat(l === "ar"
    ? "ar-AE-u-nu-latn" : "en-GB", { timeZone: "Asia/Dubai",
    weekday: "long", day: "numeric", month: "short", hour: "2-digit",
    minute: "2-digit", hour12: false }).format(
    new Date(month.scripts.deadline));
  return <section className="grid gap-3" data-testid="plan" data-now={at}>
    <h2 className="app-t-h2">{w(l, "plan.title")}</h2>
    <p className="app-t-lead">{w(l, "plan.lead")}</p>
    {by ? <p role="status" className="app-t-small" data-testid="window">
      {w(l, "plan.window", { by })}</p> : null}
    <div className="grid gap-4 md:grid-cols-2">
      {plan.map((p) => <Card key={p.id} id={`piece-${p.id}`}
        className="grid gap-2" data-testid="plan-piece">
        <h3 className="app-t-h3">{p.platform}</h3>
        {said?.piece === p.id ? said.node : null}
        {p.why?.en ? <p dir="ltr" lang="en"
          className="app-t-small whitespace-pre-line"
          data-testid="why">{p.why.en}</p> : null}
        {p.why?.ar ? <p dir="rtl" lang="ar"
          className="app-t-small whitespace-pre-line">{p.why.ar}</p> : null}
        <p className="app-t-small">{w(l, "at", { day: dayLabel(l, p.day),
          time: p.time ?? "" })}</p>
        {p.hook ? <p dir="auto" className="app-t-body font-medium">
          {p.hook[l] ?? p.hook.en ?? p.hook.ar}</p> : null}
        {p.caption.en ? <p dir="ltr" lang="en"
          className="app-t-body whitespace-pre-line">
          {p.caption.en}</p> : null}
        {p.caption.ar ? <p dir="rtl" lang="ar"
          className="app-t-body whitespace-pre-line">
          {p.caption.ar}</p> : null}
        {p.hashtags?.length ? <p dir="auto" className="app-t-small">
          {p.hashtags.join(" ")}</p> : null}
        {p.scripting ? <Script p={p} order={order} l={l}
          approve={approve} edit={edit} /> : null}
      </Card>)}
    </div>
  </section>;
}
