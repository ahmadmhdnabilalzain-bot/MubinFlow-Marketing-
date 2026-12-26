// TikTok advertising, linked for reading from its own page: the client
// gives the account's number, reads what is asked, and goes to TikTok's
// sign-in by a plain link. The ads order's own door is another page.
import { getLocale, getTranslations } from "next-intl/server";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Badge } from "../../../../components/ui/badge";
import { Button } from "../../../../components/ui/button";
import { Card } from "../../../../components/ui/card";
import { Input } from "../../../../components/client/form";
import { withBase } from "../../../../lib/base-path";
import { pageTitle } from "../../../../lib/page-title";
import { advertiserNumber } from "../../../../server/connect-names";
import { kit } from "../../../../server/host";
import {
  afterPayment, mayConnect,
} from "../../../../server/paid-connect";
import { requireClientPerson } from "../../../../server/seat";
import { setupOf } from "../../../../server/data/mine-setup";
import { disconnectPlatform } from "../../actions";

const WARN = "mt-4 rounded-2xl bg-warn-wash p-3 text-sm text-warn";

export const generateMetadata = pageTitle("clientAdsAccount");

export default async function AdsAccount({ searchParams }: {
  searchParams: Promise<Record<string, string | undefined>> }) {
  const seat = await requireClientPerson();
  const q = await searchParams;
  const t = await getTranslations("me.adsRead");
  const c = await getTranslations("me.connect");
  const setup = await setupOf(seat, seat.client);
  const linked = setup.ok ? setup.value.connections.find((x) =>
    x.platform === "tiktok-ads" && x.state === "linked") : undefined;
  const paid = await mayConnect(seat, undefined, "tiktok-ads");
  const { connect } = await kit();
  const typed = q.advertiser?.trim();
  const ready = typed && advertiserNumber(typed);
  const off = q.e === "not-connected" || q.e === "not-linked"
    || connect.why("tiktok-ads") !== null;
  return <div className="rise mx-auto max-w-md">
    <Link href="/client/setup?step=platforms" className={
      "mb-4 inline-flex min-h-11 items-center gap-1 text-sm text-ink-2"
    }><ArrowLeft size={16} aria-hidden className="rtl:rotate-180" />
      {c("back")}</Link>
    <h1 className="text-3xl font-semibold tracking-tight">{t("title")}</h1>
    <Card className="mt-4">
      <p className="text-sm" data-testid="consent">{t("what")}</p>
      <p className="mt-2 text-sm text-ink-2">{t("never")}</p>
    </Card>
    {q.e && !off ? <p role="alert" className={WARN}>{t("failed")}</p> : null}
    {linked ? <Card className="mt-4" data-testid="linked">
      <Badge tone="accent">{c("linked")}</Badge>
      <p dir="ltr" className="mt-2 text-sm">{linked.label}</p>
      <form action={disconnectPlatform} className="mt-3">
        <input type="hidden" name="platform" value="tiktok-ads" />
        <Button type="submit" variant="outline" size="sm">
          {c("disconnect")}</Button></form>
    </Card> : !paid ? <p role="status" data-testid="after-payment"
      className={WARN}>{afterPayment(await getLocale())}</p>
      : off ? <p role="status" data-testid="not-available"
      className={WARN}>{c("notAvailable")}</p> : <>
      <form method="get" className="mt-4 grid gap-2">
        <label className="text-sm font-medium" htmlFor="advertiser">
          {t("number")}</label>
        <Input id="advertiser" name="advertiser" inputMode="numeric"
          dir="ltr" required defaultValue={typed ?? ""} />
        {typed && !ready ? <p role="alert" className={WARN}>
          {t("digits")}</p> : null}
        <Button type="submit" variant="outline">{t("use")}</Button>
      </form>
      {ready ? <a data-testid="agree" href={withBase(
        `/client/connect/tiktok-ads-account/go?advertiser=${typed}`)}
        className={"mt-4 flex min-h-12 items-center justify-center "
          + "rounded-xl bg-accent px-4 font-medium text-accent-ink"}>
        {c("agree", { p: "TikTok" })}</a> : null}
    </>}
  </div>;
}
