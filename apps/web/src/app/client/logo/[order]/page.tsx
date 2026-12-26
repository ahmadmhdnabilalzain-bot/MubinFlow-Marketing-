// The client's logo order (LEDGER 4rf, 4rl, 4rn): the ideas as the
// order's own files hold them, the pick, one more set, their own words
// for a change, acceptance and the finished files.
import { Finishing } from "../../../../components/client/finishing";
import { kit } from "../../../../server/host";
import { orderWaits } from "../../../../server/talk-shut";
import { getLocale } from "next-intl/server";
import { Card, CardHeader } from "../../../../components/app";
import { Refusal } from "../../../../components/refusal";
import { withBase } from "../../../../lib/base-path";
import { appLine } from "../../../../lib/app-lines";
import { idParam } from "../../../../lib/params";
import { logoScreen } from "../../../../server/logo-view";
import { requireClientPerson } from "../../../../server/seat";
import { Brief, Change, Feedback, Files, Gets, Ideas, Send }
  from "./parts";
import { heldWords } from "./words";

export async function generateMetadata() {
  const lang = (await getLocale()) === "ar" ? "ar" : "en";
  return { title: appLine("app-logo", "title", lang) };
}

export default async function Logo({ params, searchParams }: {
  params: Promise<{ order: string }>;
  searchParams: Promise<Record<string, string | undefined>> }) {
  const seat = await requireClientPerson();
  const order = idParam((await params).order);
  const q = await searchParams;
  const r = await logoScreen(seat, seat.client, order);
  if (!r.ok) return <Refusal code={r.code} message={r.message} />;
  const v = r.value;
  const held = await orderWaits((await kit()).ports.store, seat.client,
    order);
  const lang = (await getLocale()) === "ar" ? "ar" as const : "en" as const;
  const w = heldWords(lang);
  const said = q["r"] === "ok" ? "saved" : q["r"] ? `r-${q["r"]}` : null;
  const early = ["intake", "brief-confirm", "payment"].includes(v.step);
  return <div className="app-rise grid gap-5">
    {held ? <Finishing /> : null}
    <h1 className="app-t-h1">{w("title")}</h1>
    {said ? <p role="status" className={"app-t-label rounded-app-control "
      + "bg-app-sunken px-4 py-3"}>{w(w.has(said) ? said : "r-other")}
    </p> : null}
    {early ? <Card>{w("not-open")}</Card> : null}
    <Gets w={w} />
    {v.brief ? <Brief order={order} text={v.brief} lang={lang} /> : null}
    {!early && !v.brief && v.ideas.length === 0
      ? <Card>{w("waiting")}</Card> : null}
    {v.ideas.length > 0 && !v.done ? <Ideas v={v} order={order} w={w}
      src={(id) => withBase(`/client/logo/${order}/idea/${id}`)} /> : null}
    {v.canMore ? <Send order={order} kind="more" label={w("more")} />
      : null}
    {v.canFeedback ? <Feedback v={v} order={order} w={w} /> : null}
    {v.step === "kit" || v.step === "kit-gates" || v.step === "approval"
      ? <Card>{w("making")}</Card> : null}
    {v.files.length > 0 || v.zip ? <Files v={v} order={order} w={w}
      zip={withBase(`/client/messages/download/${order}/1`)} /> : null}
    {v.canAccept ? <Send order={order} kind="accept"
      label={w("accept")} /> : null}
    {v.canChange ? <Change order={order} w={w} /> : null}
    {v.asked.length > 0 ? <Card><div lang={w.lang}><CardHeader level={2}
      title={w.text("asked")} /></div>
      <ul className="grid gap-1.5">{v.asked.map((x, i) => <li key={i}
        dir="auto" className="app-t-body">{x}</li>)}</ul></Card> : null}
  </div>;
}
