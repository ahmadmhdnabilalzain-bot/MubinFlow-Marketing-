import { getTranslations } from "next-intl/server";
import { Inbox } from "lucide-react";
import { Button, Card, CardHeader, EmptyState, Field, Input, Status,
  Textarea } from "../../../components/app";
import { Shell } from "../../../components/shell";
import { requireOwner } from "../../../server/owner/access";
import { pendingDecisions } from "../../../server/decide/support";
import { decide } from "./actions";
import { WordGuard }
  from "../../../components/client/word-guard";

export const dynamic = "force-dynamic";

/** The owner's desk: what the last seat sent up, each with the words
 * the client read, and one typed decision. */
export default async function DecideSupport({ searchParams }: {
  searchParams: Promise<Record<string, string | undefined>> }) {
  const seat = await requireOwner();
  const q = await searchParams;
  const t = await getTranslations("decide");
  const r = await pendingDecisions(seat);
  const list = r.ok ? r.value : [];
  return <Shell kit seat={seat} home="/decide/support"><div
    data-testid="decide" className={"app-scope rise mx-auto max-w-3xl "
    + "px-4 pb-24 pt-6 md:px-8"}>
    <h1 className="app-t-h1">{t("title")}</h1>
    <p className="app-t-lead mt-1">{t("lead")}</p>
    {q["e"] ? <p role="alert" className="app-t-small mt-3 text-app-bad">
      {t(q["e"] === "wrong-word" ? "errWord" : "errOther")}</p> : null}
    {q["r"] === "ok" ? <Status tone="ok">{t("done")}</Status> : null}
    {list.length === 0 ? <EmptyState className="mt-6"
      icon={<Inbox size={20} />} title={t("none")} body="" />
      : <div className="mt-6 grid gap-4">{list.map((d) => <Card key={d.id}>
        <CardHeader title={t(`topic.${d.topic}`)} hint={d.at.slice(0, 10)}
          action={<Status tone={d.answer ? "ok" : "warn"}>
            {d.answer ? t(`answered.${d.answer.kind}`) : t("open")}
          </Status>} />
        <h2 className="app-t-label">{t("wrote")}</h2>
        <p dir="auto" className="app-t-body mt-1">{d.message}</p>
        <h2 className="app-t-label mt-4">{t("told")}</h2>
        <p dir="auto" className="app-t-small mt-1">{d.draft.en}</p>
        <p dir="auto" className="app-t-small mt-1">{d.draft.ar}</p>
        {d.answer ? null : <form action={decide.bind(null, d.client, d.id)}
          className="mt-4 grid gap-3">
          <Field id={`word-${d.id}`} label={t("wordLabel")}
            hint={t("wordHint")}><Input name="word" required maxLength={20}
              autoComplete="off" data-testid="word" /></Field>
          <WordGuard kind="reply">
            <Field id={`en-${d.id}`} label={t("replyEn")}>
              <Textarea name="en" dir="ltr" /></Field>
          </WordGuard>
          <WordGuard kind="reply">
            <Field id={`ar-${d.id}`} label={t("replyAr")}>
              <Textarea name="ar" dir="rtl" /></Field>
          </WordGuard>
          <Button type="submit" size="lg" block data-testid="decide-send">
            {t("send")}</Button></form>}
      </Card>)}</div>}
  </div></Shell>;
}
