import { getLocale, getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import {
  marketingAdEditLine as editLine, marketingAdEditReason as editReason,
} from "@payroll/contract";
import { Card } from "../../../../components/ui/card";
import { Button } from "../../../../components/ui/button";
import { Badge } from "../../../../components/ui/badge";
import { appLine } from "../../../../lib/app-lines";
import { pageTitle } from "../../../../lib/page-title";
import { requireClientPerson } from "../../../../server/seat";
import { adsDoor } from "./door";
import { Finishing } from "../../../../components/client/finishing";
import { CauseForm } from "./cause-form";
import { PauseCard } from "./pause-card";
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
/** Why a tap on an ad was not taken. */
const NOT_TAKEN: Record<string, string> = { changing: "adChanging",
  changed: "adChanged", made: "editMade" };

export default async function AdsPreview({ params, searchParams }: {
  params: Promise<{ order: string; plan: string }>;
  searchParams: Promise<{ r?: string; e?: string; why?: string }> }) {
  const { order, plan } = await params;
  const q = await searchParams;
  const refusal = await getTranslations("refusal");
  const told = said(q.r);
  const seat = await requireClientPerson();
  const door = await adsDoor();
  const v = door ? await door.view(seat.client, order, plan) : null;
  if (!v) return notFound();
  const t = await getTranslations("me.adsPreview");
  const causes = await door!.causes(seat.client, order);
  const lang = await getLocale() === "ar" ? "ar" as const : "en" as const;
  const held = (id: string) => appLine("ads-app", id, lang);
  const name = (p: string) => t(`name.${p}` as never);
  const ready = v.creatives.every((c) => c.status === "approved"
    && !c.changing);
  return <div className="rise mx-auto grid max-w-2xl gap-4">
    {v.finishing ? <Finishing /> : null}
    {v.creatives.some((c) => c.moved)
      ? <Finishing line="checkingNew" /> : null}
    <h1 className="text-2xl font-semibold tracking-tight">{t("title")}</h1>
    <p className={SM} dir="auto">{t("lead")} {t("leadNote")}</p>
    {q.e === "edit" ? <p role="alert" data-testid="edit-failed"
      className={`${SM} rounded-xl border p-3`}>{held("editFailed")}{" "}
      {held(editLine(q.why ?? ""))}</p> : q.e
      ? <p role="alert" className={`${SM} rounded-xl border p-3`}>
      {NOT_TAKEN[q.e] ? held(NOT_TAKEN[q.e]!)
        : q.e === "card" ? refusal("card-number-refused")
        : t(q.e === "role" ? "refused" : q.e === "too-long" ? "tooLong"
          : "failed")}</p> : told
      ? <p role="status" className={`${SM} rounded-xl border p-3`}>
        {told === "edited" ? held("edited")
          : t(`said.${told}` as never)}</p> : q.r === "cause"
      ? <p role="status" dir="auto" data-testid="cause-saved"
        className={`${SM} rounded-xl border p-3`}>
        {causes.lines.saved[lang]}</p> : q.r === "lifted"
      ? <p role="status" dir="auto" data-testid="lift-saved"
        className={`${SM} rounded-xl border p-3`}>
        {causes.lines.liftSaved[lang]}</p> : null}
    <PauseCard view={causes} lang={lang} order={order} plan={plan} />
    <Card><p className="font-medium" data-testid="budget">
      {t("budget", { total: v.plan.totalAed, start: v.plan.startDate })}
    </p><ul className={`mt-2 ${SM}`}>{v.plan.platforms.map((p) =>
      <li key={p.platform}>{t("line", { p: name(p.platform),
        daily: p.dailyAed, days: p.days, total: p.totalAed })}</li>)}
    </ul>{v.plan.wholeUae ? <p className={`mt-2 ${SM}`}
      data-testid="whole-uae">{held("reach")}</p> : null}</Card>
    <h2 className="text-lg font-semibold">{t("adsHeading")}</h2>
    {v.creatives.map((c) => <Card key={c.id} data-testid={`ad-${c.id}`}>
      <p className="font-medium">{name(c.platform)}</p>
      {c.text.en ? <p className={SM} lang="en" dir="ltr">{c.text.en}</p>
        : null}
      {c.text.ar ? <p className={SM} lang="ar" dir="rtl">{c.text.ar}</p>
        : null}
      {c.film ? <p className={`mt-2 ${SM}`} dir="auto">
        {held("filmNotShown")}{" "}
        <a href={c.film} dir="ltr" className="underline"
          rel="noreferrer">{c.film}</a></p> : null}
      <AdWords client={seat.client} order={order} plan={plan} ad={c}
        open={!v.moneyAsked} />
      {c.refused ? <p role="alert" data-testid={`refused-${c.id}`}
        className={`mt-2 ${SM} rounded-xl border p-3`}>
        {appLine("ads-app", "editNotUsed", lang, {
          why: held(editLine(editReason(c.refused))) })}
      </p> : null}
      {c.changing ? <p className={`mt-2 ${SM}`}
        data-testid={`changing-${c.id}`}>{held("adChanging")}</p>
        : c.status === "approved" ? <Badge tone="accent">{t("approved")}
      </Badge> : <div className="mt-3 grid gap-2">
        <form action={approveAd}><input type="hidden" name="order"
          value={order} /><input type="hidden" name="plan" value={plan} />
        <input type="hidden" name="creative" value={c.id} />
        <input type="hidden" name="shown" value={c.mark} />
        <Button type="submit">{t("approve")}</Button></form>
        {c.left > 0 ? <form action={changeAd} className="grid gap-2">
          <input type="hidden" name="order" value={order} />
          <input type="hidden" name="plan" value={plan} />
          <input type="hidden" name="creative" value={c.id} />
          <label className={SM}>{t("note")}
            <WordGuard kind="other">
              <textarea name="note" required dir="auto"
                data-testid={`note-${c.id}`}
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
      {v.moneyMark ? <input type="hidden" name="shown"
        value={v.moneyMark} /> : null}
      <Button type="submit" data-testid="approve-money">
        {t("approveMoney", { total: v.plan.totalAed })}</Button></form>
      : <p className={SM} data-testid="money-wait">{t("moneyWait")}</p>}
    {causes.closed ? null : <CauseForm view={causes} lang={lang}
      order={order} plan={plan} platforms={v.plan.platforms.map((p) =>
        ({ id: p.platform, label: name(p.platform) }))} />}
  </div>;
}
