import { getLocale, getTranslations } from "next-intl/server";
import { withBase } from "../../../../lib/base-path";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { Badge } from "../../../../components/ui/badge";
import { Card } from "../../../../components/ui/card";
import { platformParam, signsAlone } from "../../../../lib/platforms";
import { kit } from "../../../../server/host";
import {
  afterPayment, mayConnect,
} from "../../../../server/paid-connect";
import { requireClientPerson } from "../../../../server/seat";
import { setupOf } from "../../../../server/data/mine-setup";
import { disconnectPlatform } from "../../actions";
import { Button } from "../../../../components/ui/button";
import { appLine } from "../../../../lib/app-lines";
import { pageTitle } from "../../../../lib/page-title";
import {
  ADS_PLATFORM_NAMES, ADS_PLATFORMS, ADS_REPLY_DOORS,
} from "@payroll/contract";
import { loadServer } from "../../../../server/load";

const WAITS = "mt-4 rounded-2xl bg-warn-wash p-3 text-sm text-warn";
const ADS_DOOR = "../../../../packages/host-prod/src/ads-accounts.ts";
type AdsDoor = { ADS_WIRED_DOORS: Partial<Record<string, object>>;
  adsAccountsOver(h: unknown): Promise<
  { off: string } | { buttons(c: string, o: string):
  Promise<{ platform: string; url: string }[]> }> };

/** The ads connect button of this platform for the order in the
 * address, and whether a reply door is wired for it: only where the
 * client ticked it; none when it is not ticked or the door is off. */
async function adsButton(platform: string, order: string | undefined,
  client: string): Promise<{ url: string; replies: boolean } | null> {
  const prod = (await kit()).prod;
  if (!order || !prod) return null;
  try {
    const m = await loadServer<AdsDoor>(ADS_DOOR);
    const door = await m.adsAccountsOver(prod);
    if ("off" in door) return null;
    const all = await door.buttons(client, order);
    const url = all.find((b) => b.platform === platform)?.url;
    return url ? { url, replies: !!m.ADS_WIRED_DOORS[platform] } : null;
  } catch { return null; }
}

/** The page of one ticked ads platform: the rights we use (ads and
 * figures, and comments and messages where a reply door is wired), then
 * one button to the platform's own sign-in. No password is
 * asked here. A platform not
 * ticked has no button. */
async function adsPage(id: string, order: string | undefined) {
  const seat = await requireClientPerson();
  // Google Ads signs in here, not at the other service, when it is on
  if (id === "google" && !(await kit()).connect.why("google-ads")) {
    redirect("/client/connect/google-ads");
  }
  const t = await getTranslations("me.connect");
  // the connector is asked only for a paid order
  if (order && !await mayConnect(seat, `ads:${id}`, order)) {
    return <div className="rise mx-auto max-w-md">
      <h1 className="text-3xl font-semibold tracking-tight">
        {t("title", { p: ADS_PLATFORM_NAMES[id]! })}</h1>
      <p role="status" data-testid="after-payment"
        className={`${WAITS} empty:hidden`}>
        {afterPayment(await getLocale())}</p>
    </div>;
  }
  const button = await adsButton(id, order, seat.client);
  if (!button) return notFound();
  const { url, replies } = button;
  const door = ADS_REPLY_DOORS[id as keyof typeof ADS_REPLY_DOORS];
  const name = ADS_PLATFORM_NAMES[id]!;
  const lang = await getLocale() === "ar" ? "ar" as const : "en" as const;
  return <div className="rise mx-auto max-w-md">
    <h1 className="text-3xl font-semibold tracking-tight">
      {t("title", { p: name })}</h1>
    <Card className="mt-4"><p className="text-sm" data-testid="consent">
      {t("adsConsent", { p: name })}</p>
    <p className="mt-2 text-sm">{t("adsWhat")}</p>
    <ul className="mt-1 list-disc ps-5 text-sm text-ink-2">
      <li>{t("adsRightAds")}</li><li>{t("adsRightFigures")}</li>
      {replies && door.comment && <li>{t("adsRightReads")}</li>}
      {replies && door.message && <li>{t("adsRightMessages")}</li>}</ul>
    <p className="mt-2 text-sm">{appLine("app-start-ads", "signInAsks", lang)}
    </p>
    <p className="mt-2 text-sm">{t("adsEnd")}</p></Card>
    <a href={url} data-testid="agree-ads" className={
      "mt-4 flex min-h-12 items-center justify-center rounded-xl "
      + "bg-accent px-4 font-medium text-accent-ink"
    }>{t("agree", { p: name })}</a>
  </div>;
}

export const generateMetadata = pageTitle("clientConnectId");

export default async function Connect({ params, searchParams }:
  { params: Promise<{ id: string }>;
    searchParams?: Promise<{ order?: string; e?: string }> }) {
  const raw = (await params).id;
  const q = await searchParams;
  const order = q?.order;
  // an ads platform of the ads order's form: its own page, one button
  if ((ADS_PLATFORMS as readonly string[]).includes(raw)) {
    return adsPage(raw, order);
  }
  const platform = platformParam(raw);
  const seat = await requireClientPerson();
  const t = await getTranslations("me.connect");
  const lang = await getLocale() === "ar" ? "ar" as const : "en" as const;
  const p = await getTranslations("me.setup.platform");
  const r = await setupOf(seat, seat.client);
  const v = r.ok ? r.value : null;
  const typed = v?.links.find((l) => l.platform === platform)?.url;
  const linked = v?.connections.find((c) => c.platform === platform
    && c.state === "linked");
  const paid = await mayConnect(seat, platform);
  const { connect } = await kit();
  const why = connect.why(platform);
  const name = p(platform);
  const lapsed = v?.connections.some((c) => c.platform === platform
    && c.state === "lapsed");
  return <div className="rise mx-auto max-w-md">
    <Link href="/client/setup?step=platforms" className={
      "mb-4 inline-flex min-h-11 items-center gap-1 text-sm text-ink-2"
    }><ArrowLeft size={16} aria-hidden className="rtl:rotate-180" />
      {t("back")}</Link>
    <h1 className="text-3xl font-semibold tracking-tight">
      {t("title", { p: name })}</h1>
    <Card className="mt-4">
      <p className="flex items-center gap-2 font-medium">
        <ShieldCheck aria-hidden className="text-accent" />{t("what")}</p>
      <ul className="mt-2 list-disc ps-5 text-sm text-ink-2">
        {platform === "google-ads" ? <>
          <li>{t("adsRightAds")}</li><li>{t("adsRightFigures")}</li></>
          : <><li>{t("reads")}</li><li>{t("posts")}</li>
            <li>{t("never")}</li></>}
      </ul>
      <p className="mt-3 text-sm" data-testid="consent">
        {t("consent", { p: name })}</p>
    </Card>
    {platform === "google-ads" && (q?.e === "pause" || q?.e === "unlink")
      ? <p role="alert" dir="auto" data-testid={q.e === "pause"
        ? "not-paused" : "not-disconnected"}
      className="mt-4 rounded-2xl bg-warn-wash p-3 text-sm text-warn">
      {appLine("ads-app", q.e === "pause" ? "notPaused"
        : "notDisconnected", lang)}</p> : null}
    {lapsed ? <p role="alert" data-testid="lapsed"
      className="mt-4 rounded-2xl bg-warn-wash p-3 text-sm text-warn">
      {t("ended", { p: name })}</p> : null}
    {linked ? <Card className="mt-4" data-testid="linked">
      <Badge tone="accent">{t("linked")}</Badge>
      <p dir="ltr" className="mt-2 text-sm">{linked.label}</p>
      {linked.lapsesOn ? <p className="text-xs text-ink-3">
        {t("lapses", { on: linked.lapsesOn })}</p> : null}
      {platform === "google-ads" ? <Link data-testid="gads-account"
        href="/client/connect/google-ads-account" className={
          "mt-2 inline-flex min-h-11 items-center text-sm font-medium"}>
        {t("chooseAccount")}</Link> : null}
      <form action={disconnectPlatform} className="mt-3">
        <input type="hidden" name="platform" value={platform} />
        <Button type="submit" variant="outline" size="sm">
          {t("disconnect")}</Button></form>
    </Card> : !paid ? <p role="status" data-testid="after-payment"
      className={`${WAITS} empty:hidden`}>
      {afterPayment(await getLocale())}</p>
      : why ? <p role="status" data-testid="not-available"
      className="mt-4 rounded-2xl bg-warn-wash p-3 text-sm text-warn">
      {t("notAvailable")}</p>
      : !signsAlone(platform)
        && (!typed || connect.unnamed(platform, typed)) ? <p role="status"
        data-testid="need-address"
        className="mt-4 rounded-2xl bg-warn-wash p-3 text-sm text-warn">
        {t(typed ? "needName" : "needAddress")}</p>
        : <a href={withBase(`/client/connect/${platform}/go`)}
          data-testid="agree" className={
            "mt-4 flex min-h-12 items-center justify-center rounded-xl "
            + "bg-accent px-4 font-medium text-accent-ink"
          }>{t("agree", { p: name })}</a>}
  </div>;
}
