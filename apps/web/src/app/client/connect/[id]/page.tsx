import { getTranslations } from "next-intl/server";
import { withBase } from "../../../../lib/base-path";
import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { Badge } from "../../../../components/ui/badge";
import { Card } from "../../../../components/ui/card";
import { platformParam } from "../../../../lib/platforms";
import { kit } from "../../../../server/host";
import { requireClientPerson } from "../../../../server/seat";
import { setupOf } from "../../../../server/data/mine-setup";
import { disconnectPlatform } from "../../actions";
import { Button } from "../../../../components/ui/button";
import { pageTitle } from "../../../../lib/page-title";

export const generateMetadata = pageTitle("clientConnectId");

export default async function Connect({ params }:
  { params: Promise<{ id: string }> }) {
  const platform = platformParam((await params).id);
  const seat = await requireClientPerson();
  const t = await getTranslations("me.connect");
  const p = await getTranslations("me.setup.platform");
  const r = await setupOf(seat, seat.client);
  const v = r.ok ? r.value : null;
  const typed = v?.links.find((l) => l.platform === platform)?.url;
  const linked = v?.connections.find((c) => c.platform === platform
    && c.state === "linked");
  const why = (await kit()).connect.why(platform);
  const name = p(platform);
  return <div className="rise mx-auto max-w-md">
    <Link href="/client/setup?step=platforms" className={
      "mb-4 inline-flex min-h-11 items-center gap-1 text-sm text-ink-2"
    }><ArrowLeft size={16} aria-hidden className="rtl:rotate-180" />
      {t("back")}</Link>
    <h1 className="text-2xl font-semibold tracking-tight">
      {t("title", { p: name })}</h1>
    <Card className="mt-4">
      <p className="flex items-center gap-2 font-medium">
        <ShieldCheck aria-hidden className="text-accent" />{t("what")}</p>
      <ul className="mt-2 list-disc ps-5 text-sm text-ink-2">
        <li>{t("reads")}</li><li>{t("posts")}</li><li>{t("never")}</li>
      </ul>
      <p className="mt-3 text-sm" data-testid="consent">
        {t("consent", { p: name })}</p>
    </Card>
    {linked ? <Card className="mt-4" data-testid="linked">
      <Badge tone="accent">{t("linked")}</Badge>
      <p dir="ltr" className="mt-2 text-sm">{linked.label}</p>
      {linked.lapsesOn ? <p className="text-xs text-ink-3">
        {t("lapses", { on: linked.lapsesOn })}</p> : null}
      <form action={disconnectPlatform} className="mt-3">
        <input type="hidden" name="platform" value={platform} />
        <Button type="submit" variant="outline" size="sm">
          {t("disconnect")}</Button></form>
    </Card> : why ? <p role="status" data-testid="not-available"
      className="mt-4 rounded-2xl bg-warn-wash p-3 text-sm text-warn">
      {t("notAvailable")}</p>
      : !typed ? <p role="status" data-testid="need-address"
        className="mt-4 rounded-2xl bg-warn-wash p-3 text-sm text-warn">
        {t("needAddress")}</p>
        : <a href={withBase(`/client/connect/${platform}/go`)}
          data-testid="agree" className={
            "mt-4 flex min-h-12 items-center justify-center rounded-xl "
            + "bg-accent px-4 font-medium text-accent-ink"
          }>{t("agree", { p: name })}</a>}
  </div>;
}
