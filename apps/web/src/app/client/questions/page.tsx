import { getTranslations } from "next-intl/server";
import { MessageCircleQuestion } from "lucide-react";
import { Area } from "../../../components/client/form";
import { Notice } from "../../../components/client/notice";
import { Refusal } from "../../../components/refusal";
import { Badge } from "../../../components/ui/badge";
import { Button } from "../../../components/ui/button";
import { Card } from "../../../components/ui/card";
import { questionsOf } from "../../../server/data/mine-questions";
import { requireClientPerson } from "../../../server/seat";
import { saveAnswers } from "../actions";
import { pageTitle } from "../../../lib/page-title";

export const generateMetadata = pageTitle("clientQuestions");

export default async function Questions({ searchParams }: {
  searchParams: Promise<Record<string, string | undefined>> }) {
  const seat = await requireClientPerson();
  const q = await searchParams;
  const t = await getTranslations("me.questions");
  const r = await questionsOf(seat, seat.client);
  if (!r.ok) return <Refusal code={r.code} message={r.message} />;
  const v = r.value;
  return <div className="rise">
    <h1 className="text-2xl font-semibold tracking-tight">{t("title")}</h1>
    <p className="mt-1 text-ink-2">{t("lead")}</p>
    <div className="mt-4"><Notice q={q} /></div>
    {!v ? <Card className="flex items-center gap-3 text-ink-2"
      data-testid="no-questions">
      <MessageCircleQuestion aria-hidden />{t("none")}</Card>
      : <form action={saveAnswers} className="grid gap-5">
        <p className="text-sm text-ink-2" data-testid="unanswered">
          {t("left", { n: v.unanswered })}</p>
        {v.groups.map((g) => <section key={g.group} className="grid gap-3">
          <h2 dir="auto" className="text-lg font-semibold">
            {t.has(`groups.${g.group}` as never)
              ? t(`groups.${g.group}` as never) : g.group}</h2>
          {g.questions.map((x) => <Card key={x.field} data-testid="question">
            <label htmlFor={`q-${x.field}`} dir="auto"
              className="block font-medium">{x.ask}</label>
            <p dir="auto" className="mt-1 text-sm text-ink-2">
              {t("why")} {x.why}</p>
            {x.waits.length > 0 ? <p className={
              "mt-1 flex flex-wrap items-center gap-1 text-xs text-ink-3"
            }>
              {t("waits")} {x.waits.map((w) => <Badge key={w}>{w}</Badge>)}
            </p> : null}
            <Area id={`q-${x.field}`} name={`q:${x.field}`} dir="auto"
              maxLength={400} defaultValue={x.answer} className="mt-3"
              aria-label={x.ask} />
          </Card>)}
        </section>)}
        <p className="text-xs text-ink-2">{t("note")}</p>
        <Button type="submit">{t("save")}</Button>
      </form>}
  </div>;
}
