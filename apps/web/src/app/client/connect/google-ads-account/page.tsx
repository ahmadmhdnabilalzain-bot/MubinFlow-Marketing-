// Which Google Ads account to advertise from. The words of the ad are
// written by our copywriter and approved on the ads preview.
import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { ArrowLeft } from "lucide-react";
import { Button } from "../../../../components/ui/button";
import { Card } from "../../../../components/ui/card";
import { kit } from "../../../../server/host";
import {
  afterPayment, mayConnect,
} from "../../../../server/paid-connect";
import { requireClientPerson } from "../../../../server/seat";
import { appLine } from "../../../../lib/app-lines";
import { pageTitle } from "../../../../lib/page-title";
import { saveGoogleAds } from "./actions";

export const generateMetadata = pageTitle("clientConnectId");

const REASONS: Record<string, string> = { running: "gadsRunning",
  zone: "gadsZone", currency: "gadsCurrency", account: "gadsAccount" };

export default async function GoogleAdsAccount({ searchParams }:
  { searchParams: Promise<{ r?: string; e?: string }> }) {
  const seat = await requireClientPerson();
  const q = await searchParams;
  const t = await getTranslations("me.googleAds");
  const lang = await getLocale() === "ar" ? "ar" as const : "en" as const;
  const held = (id: string) => appLine("ads-app", id, lang);
  const paid = await mayConnect(seat, undefined, "google-ads");
  const view = paid
    ? await (await kit()).connect.gads?.view(seat.client) : undefined;
  const back = <Link href="/client/connect/google-ads" className={
    "mb-4 inline-flex min-h-11 items-center gap-1 text-sm text-ink-2"}>
    <ArrowLeft size={16} aria-hidden className="rtl:rotate-180" />
    {t("back")}</Link>;
  if (!paid) return <div className="rise mx-auto max-w-md">{back}
    <p role="status" data-testid="after-payment" className={
      "rounded-2xl bg-warn-wash p-3 text-sm text-warn"}>
      {afterPayment(lang)}</p>
  </div>;
  if (!view?.ok || !view.accounts.length) return <div
    className="rise mx-auto max-w-md">{back}
    <p role="status" data-testid="gads-none" className={
      "rounded-2xl bg-warn-wash p-3 text-sm text-warn"}>{t("none")}</p>
  </div>;
  return <div className="rise mx-auto max-w-md">{back}
    <h1 className="text-3xl font-semibold tracking-tight">
      {held("gadsTitle")}</h1>
    {q.r ? <p role="status" data-testid="gads-saved"
      className="mt-3 text-sm">{t("saved")}</p> : null}
    {q.e ? <p role="alert" data-testid="gads-error"
      className="mt-3 rounded-2xl bg-warn-wash p-3 text-sm text-warn">
      {held(REASONS[q.e]
        ?? "gadsError")}</p> : null}
    {view.unread ? <p role="status" data-testid="gads-unread"
      className="mt-3 rounded-2xl bg-warn-wash p-3 text-sm text-warn">
      {held("gadsUnread")}</p> : null}
    <Card className="mt-4"><form action={saveGoogleAds}
      className="grid gap-4">
      <fieldset className="grid gap-2">
        <legend className="text-sm font-medium">{t("which")}</legend>
        {view.accounts.map((a) => <label key={a.id}
          className="flex min-h-11 items-center gap-2 text-sm">
          <input type="radio" name="customer" value={a.id} required
            defaultChecked={a.id === view.customer
              || view.accounts.length === 1 && !view.unread} />
          <span>{a.name} <bdi dir="ltr">{a.id} · {a.currency}</bdi></span>
        </label>)}
      </fieldset>
      <Button type="submit">{t("save")}</Button>
    </form></Card>
  </div>;
}
