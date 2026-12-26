import { desk, placed } from "../../../../../server/chat-desk-host";
import { getLocale, getTranslations } from "next-intl/server";
import { Check, Images } from "lucide-react";
import { Badge, Button, Card, EmptyState, Textarea, Status }
  from "../../../../../components/app";
import { requireClientPerson } from "../../../../../server/seat";
import { conceptsOf, orderOfJob } from
  "../../../../../server/data/mine-concepts";
import { ConceptChat } from "./chat";
import { conceptChatOf } from
  "../../../../../server/data/mine-concept-chat";
import { moreAction, pickAction } from "./actions";
import { WordGuard }
  from "../../../../../components/client/word-guard";

/** The five concept pictures, large; the client picks one (LEDGER 4qp). */
export default async function Concepts({ params, searchParams }: {
  params: Promise<{ job: string }>;
  searchParams: Promise<Record<string, string | undefined>> }) {
  const seat = await requireClientPerson();
  const { job } = await params;
  const q = await searchParams;
  const t = await getTranslations("appConcepts");
  const refusal = await getTranslations("refusal");
  const ar = (await getLocale()) === "ar";
  const order = await orderOfJob(seat, seat.client, job);
  const r = order ? await conceptsOf(seat, seat.client, order) : null;
  const v = r?.ok ? r.value : null;
  // the account manager's chat adjusts written concepts; a card set
  // has none until the pick is written out
  const cr = order && v && !v.cards && !v.finishing
    && v.concepts.length > 0
    ? await conceptChatOf(seat, seat.client, order) : null;
  const live = cr?.ok ? await (await desk()).view(seat.client,
    `concept:${job}:${order}`) : null;
  return <div className={"app-scope rise mx-auto max-w-5xl px-4 pb-24 "
    + "pt-6 md:px-8"}>
    <h1 className="app-t-h1">{t("title")}</h1>
    <p className="app-t-lead mt-1 max-w-[60ch]">{t("lead")}</p>
    {q["e"] ? <p role="alert" className="app-t-small mt-3 text-app-bad"
      data-testid="concepts-error">{q["e"] === "too-long"
        ? refusal("too-long") : t(q["e"] === "already-picked"
        ? "errAlready" : q["e"] === "unpaid" ? "errUnpaid"
          : q["e"] === "already-asked" ? "errAsked"
            : ["unavailable", "agent-refused"].includes(q["e"])
              ? "errChat"
            : q["e"] === "remaking" ? "askedTitle"
              : q["e"] === "changed" ? "checkingNew"
              : q["e"] === "locked" ? "errLocked" : "errOther")}</p>
      : null}
    {v?.finishing ? <p role="status" className="app-t-small mt-3"
      data-testid="finishing">{t("finishing")}</p> : null}
    {v?.checking ? <p role="status" className="app-t-small mt-3"
      data-testid="checking">{t("checkingNew")}</p> : null}
    {v?.checking || v?.finishing && !v.pick ? null : v?.more === "asked"
      ? <EmptyState className="mt-6"
      icon={<Images size={20} />} title={t("askedTitle")}
      body={t("asked")} /> : !v || v.concepts.length === 0
      ? <EmptyState className="mt-6"
        icon={<Images size={20} />} title={t("noneTitle")}
        body={t("none")} /> : v.pick ? <Picked t={t} ar={ar} v={v}
          />
      : <form action={pickAction} className="mt-6 grid gap-6"
        data-testid="concepts-form">
        <input type="hidden" name="job" value={job} />
        <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {v.concepts.map((c, i) => <li key={c.id}><label
            className="group relative block cursor-pointer">
            <input type="hidden" name={`print:${c.id}`}
              value={c.print ?? ""} />
            <input type="radio" name="concept" value={c.id} required
              className={"peer absolute inset-0 z-10 size-full "
                + "cursor-pointer opacity-0"} />
            <Card interactive className={"overflow-hidden p-0 "
              + "peer-checked:shadow-app-focus peer-focus-visible:"
              + "shadow-app-focus"}>
              <span className={"block aspect-[4/3] overflow-hidden "
                + "bg-app-sunken"}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={c.image} alt="" width={800} height={600}
                  loading={i < 2 ? "eager" : "lazy"}
                  className="size-full object-cover object-top" />
              </span>
              <span className="flex items-start justify-between gap-3 p-4">
                <span className="min-w-0">
                  <span className="app-t-label block">{t("concept",
                    { n: i + 1 })}</span>
                  <span dir="auto" className="app-t-h3 mt-0.5 block">
                    {(ar ? c.headline.ar || c.headline.en
                      : c.headline.en || c.headline.ar)}</span>
                </span>
                <Check size={18} strokeWidth={1.25} aria-hidden
                  className={"mt-1 shrink-0 opacity-0 "
                    + "group-has-[:checked]:opacity-100"} />
              </span>
            </Card></label></li>)}
        </ul>
        <div className="grid max-w-xl gap-2">
          <label htmlFor="comments" className="app-t-label">
            {t("likeLabel")}</label>
          <WordGuard kind="concept">
            <Textarea id="comments" name="comments" dir="auto"
              rows={3} placeholder={t("likeHint")} />
          </WordGuard>
          <Button type="submit" size="lg" data-testid="pick">
            {t("pick")}</Button>
          <p className="app-t-small">{t("rounds")}</p>
        </div>
      </form>}
    {v?.more === "available" ? <form action={moreAction}
      className="mt-10 grid max-w-xl gap-2 border-t border-app-line pt-6"
      data-testid="more-form">
      <input type="hidden" name="job" value={job} />
      <h2 className="app-t-h3">{t("moreTitle")}</h2>
      <p className="app-t-small">{t("moreNote")}</p>
      <WordGuard kind="concept">
        <Textarea name="why" dir="auto" rows={2}
          aria-label={t("moreWhy")} placeholder={t("moreWhy")} />
      </WordGuard>
      <Button type="submit" variant="secondary" size="lg"
        data-testid="more">{t("more")}</Button>
    </form> : null}
    {cr?.ok && order && live ? <ConceptChat job={job} order={order}
      live={live} chat={{ ...cr.value, turns: await placed(seat.client,
        `concept:${job}:${order}`, cr.value.turns) }}
      canSay={seat.signer.role === "client-owner"} /> : null}
  </div>;
}

type T = Awaited<ReturnType<typeof getTranslations>>;
function Picked({ t, ar, v }: { t: T; ar: boolean;
  v: NonNullable<Awaited<ReturnType<typeof conceptsOf>> extends
    infer R ? R extends { ok: true; value: infer V } ? V : never : never> }) {
  const c = v.concepts.find((x) => x.id === v.pick!.concept)!;
  return <div className="mt-6 grid gap-4 md:grid-cols-2"
    data-testid="concepts-picked">
    <Card className="overflow-hidden p-0">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={c.image} alt="" className={"aspect-[4/3] w-full "
        + "object-cover object-top"} />
    </Card>
    <div className="grid content-start gap-3">
      <Status tone="ok">{t("picked")}</Status>
      <h2 dir="auto" className="app-t-h2">{ar ? c.headline.ar
        || c.headline.en : c.headline.en || c.headline.ar}</h2>
      {v.pick!.comments ? <p dir="auto" className="app-t-body">
        <Badge>{t("yourWords")}</Badge> {v.pick!.comments}</p> : null}
      <p className="app-t-small">{t("next")}</p>
      <p className="app-t-small" data-testid="locked">{t("locked")}</p>
    </div>
  </div>;
}
