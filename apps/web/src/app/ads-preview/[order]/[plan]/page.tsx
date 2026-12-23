import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { Card } from "../../../../components/ui/card";
import { Button } from "../../../../components/ui/button";
import { Badge } from "../../../../components/ui/badge";
import { pageTitle } from "../../../../lib/page-title";
import { requireClientPerson } from "../../../../server/seat";
import { adsDoor } from "./door";
import { approveAd, approveBudget, changeAd } from "./actions";
import { AdWords } from "./words";
import { WordGuard }
  from "../../../../components/client/word-guard";

export const generateMetadata = pageTitle("adsPreview");
const SM = "text-sm leading-relaxed";
const SAID = ["ad", "change", "money", "edited"] as const;
const said = (r: string | undefined) => SAID.find((x) => x === r);

/** The ads plan the client signs in to open (LEDGER 4un, 4ry): the
 * budget, each ad in English and in Arabic, and the buttons. It is the
 * client's own budget paid to the platforms; no fee of ours is shown. */
export default async function AdsPreview({ params, searchParams }: {
  params: Promise<{ order: string; plan: string }>;
  searchParams: Promise<{ r?: string; e?: string; why?: string }> }) {
  const { order, plan } = await params;
  const q = await searchParams;
  const told = said(q.r);
  const seat = await requireClientPerson();
  const door = await adsDoor();
  const v = door ? await door.view(seat.client, order, plan) : null;
  if (!v) return notFound();
  const t = await getTranslations("me.adsPreview");
  const name = (p: string) => t(`name.${p}` as never);
  const ready = v.creatives.every((c) => c.status === "approved");
  return <div className="rise mx-auto grid max-w-2xl gap-4">
    <h1 className="text-2xl font-semibold tracking-tight">{t("title")}</h1>
    <p className={SM} dir="auto">{t("lead")} {t("leadNote")}</p>
    {q.e === "edit" ? <p role="alert" data-testid="edit-failed"
      className={`${SM} rounded-xl border p-3`}>{t("editFailed")}{" "}
      <bdi>{q.why}</bdi></p> : q.e
      ? <p role="alert" className={`${SM} rounded-xl border p-3`}>
      {t(q.e === "role" ? "refused" : q.e === "too-long" ? "tooLong"
        : "failed")}</p> : told
      ? <p role="status" className={`${SM} rounded-xl border p-3`}>
        {t(`said.${told}` as never)}</p> : null}
    <Card><p className="font-medium" data-testid="budget">
      {t("budget", { total: v.plan.totalAed, start: v.plan.startDate })}
    </p><ul className={`mt-2 ${SM}`}>{v.plan.platforms.map((p) =>
      <li key={p.platform}>{t("line", { p: name(p.platform),
        daily: p.dailyAed, days: p.days, total: p.totalAed })}</li>)}
    </ul>{v.plan.wholeUae ? <p className={`mt-2 ${SM}`}
      data-testid="whole-uae">{t("reach")}</p> : null}</Card>
    <h2 className="text-lg font-semibold">{t("adsHeading")}</h2>
    {v.creatives.map((c) => <Card key={c.id} data-testid={`ad-${c.id}`}>
      <p className="font-medium">{name(c.platform)}</p>
      <p className={SM} lang="en" dir="ltr">{c.text.en}</p>
      <p className={SM} lang="ar" dir="rtl">{c.text.ar}</p>
      <AdWords client={seat.client} order={order} plan={plan} ad={c}
        open={!v.moneyAsked} />
      {c.status === "approved" ? <Badge tone="accent">{t("approved")}
      </Badge> : <div className="mt-3 grid gap-2">
        <form action={approveAd}><input type="hidden" name="order"
          value={order} /><input type="hidden" name="plan" value={plan} />
        <input type="hidden" name="creative" value={c.id} />
        <Button type="submit">{t("approve")}</Button></form>
        {c.left > 0 ? <form action={changeAd} className="grid gap-2">
          <input type="hidden" name="order" value={order} />
          <input type="hidden" name="plan" value={plan} />
          <input type="hidden" name="creative" value={c.id} />
          <label className={SM}>{t("note")}
            <WordGuard kind="other">
              <textarea name="note" required dir="auto"
                className="mt-1 w-full rounded-xl border p-2" />
            </WordGuard></label>
          <Button type="submit" variant="outline">{t("change")}</Button>
          <p className={`${SM} text-ink-2`}>{t("left", { n: c.left })}</p>
        </form> : <p className={SM}>{t("none")}</p>}
      </div>}</Card>)}
    <h2 className="text-lg font-semibold">{t("moneyHeading")}</h2>
    {v.moneyApproved ? <p className={SM} data-testid="money-done">
      {t("moneyDone")}</p> : v.moneyAsked && ready
      ? <form action={approveBudget}><input type="hidden" name="order"
        value={order} /><input type="hidden" name="plan" value={plan} />
      <input type="hidden" name="total" value={v.plan.totalAed} />
      <Button type="submit" data-testid="approve-money">
        {t("approveMoney", { total: v.plan.totalAed })}</Button></form>
      : <p className={SM} data-testid="money-wait">{t("moneyWait")}</p>}
  </div>;
}
