// Which Google Ads account to advertise from, and what the search ad
// says: the client's own words, checked against Google's lengths.
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { ArrowLeft } from "lucide-react";
import { Button } from "../../../../components/ui/button";
import { Card } from "../../../../components/ui/card";
import { kit } from "../../../../server/host";
import { requireClientPerson } from "../../../../server/seat";
import { pageTitle } from "../../../../lib/page-title";
import { saveGoogleAds } from "./actions";

export const generateMetadata = pageTitle("clientConnectId");

const box = "app-focus w-full rounded-xl border border-line bg-transparent "
  + "px-3 py-2";

export default async function GoogleAdsAccount({ searchParams }:
  { searchParams: Promise<{ r?: string; e?: string }> }) {
  const seat = await requireClientPerson();
  const q = await searchParams;
  const refusal = await getTranslations("refusal");
  const t = await getTranslations("me.googleAds");
  const view = await (await kit()).connect.gads?.view(seat.client);
  const back = <Link href="/client/connect/google-ads" className={
    "mb-4 inline-flex min-h-11 items-center gap-1 text-sm text-ink-2"}>
    <ArrowLeft size={16} aria-hidden className="rtl:rotate-180" />
    {t("back")}</Link>;
  if (!view?.ok || !view.accounts.length) return <div
    className="rise mx-auto max-w-md">{back}
    <p role="status" data-testid="gads-none" className={
      "rounded-2xl bg-warn-wash p-3 text-sm text-warn"}>{t("none")}</p>
  </div>;
  const w = view.words;
  const area = (name: "keywords" | "headlines" | "descriptions",
    rows: number) => <label className="grid gap-1 text-sm">{t(name)}
    <textarea name={name} rows={rows} required dir="auto" className={box}
      defaultValue={w?.[name].join("\n")} /></label>;
  return <div className="rise mx-auto max-w-md">{back}
    <h1 className="text-3xl font-semibold tracking-tight">{t("title")}</h1>
    {q.r ? <p role="status" data-testid="gads-saved"
      className="mt-3 text-sm">{t("saved")}</p> : null}
    {q.e ? <p role="alert" data-testid="gads-error"
      className="mt-3 rounded-2xl bg-warn-wash p-3 text-sm text-warn">
      {q.e === "card" ? refusal("card-number-refused") : t("error")}</p>
      : null}
    <Card className="mt-4"><form action={saveGoogleAds}
      className="grid gap-4">
      <fieldset className="grid gap-2">
        <legend className="text-sm font-medium">{t("which")}</legend>
        {view.accounts.map((a) => <label key={a.id}
          className="flex min-h-11 items-center gap-2 text-sm">
          <input type="radio" name="customer" value={a.id} required
            defaultChecked={a.id === view.customer
              || view.accounts.length === 1} />
          <span>{a.name} <bdi dir="ltr">{a.id} · {a.currency}</bdi></span>
        </label>)}
      </fieldset>
      <label className="grid gap-1 text-sm">{t("page")}
        <input name="finalUrl" type="url" required dir="ltr"
          className={box} defaultValue={w?.finalUrl} /></label>
      {area("keywords", 4)}{area("headlines", 4)}
      {area("descriptions", 3)}
      <label className="flex min-h-11 items-center gap-2 text-sm">
        <input type="checkbox" name="wholeUae" value="yes"
          defaultChecked={w?.wholeUae} />{t("wholeUae")}</label>
      <Button type="submit">{t("save")}</Button>
    </form></Card>
  </div>;
}
