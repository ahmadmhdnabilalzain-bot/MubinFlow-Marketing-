// What one ad shows beyond its two sentences: the picture or film it is
// made with, a search ad's words, and the client's own change to them.
import { getLocale } from "next-intl/server";
import { Button } from "../../../../components/ui/button";
import { appLine } from "../../../../lib/app-lines";
import { withBase } from "../../../../lib/base-path";
import { editAd } from "./actions";
import type { AdsView } from "./door";

const SM = "text-sm leading-relaxed";
const BOX = "mt-1 w-full rounded-xl border p-2";
const LISTS = [["keywords", "searches"], ["headlines", "headlines"],
  ["descriptions", "descriptions"]] as const;

export async function AdWords({ client, order, plan, ad, open }: {
  client: string; order: string; plan: string; open: boolean;
  ad: AdsView["creatives"][number] }) {
  const lang = await getLocale() === "ar" ? "ar" as const : "en" as const;
  const t = (id: string) => appLine("ads-app", id, lang);
  const src = ad.media ? withBase(`/api/file/${client}/${ad.media.file}`)
    : "";
  return <div className="mt-2 grid gap-2">
    {ad.media?.kind === "image"
      ? <img src={src} alt="" width={1080} height={1080}
        className="h-64 w-full rounded-xl bg-wash object-contain" />
      : ad.media ? <video src={src} controls
        className="max-h-64 rounded-xl" /> : null}
    {ad.search ? LISTS.map(([k, label]) => <div key={k}>
      <p className="text-sm font-medium">{t(label)}</p>
      <ul className={`${SM} list-disc ps-5`}>{ad.search![k].map((x) =>
        <li key={x} dir="auto">{x}</li>)}</ul></div>) : null}
    {open ? <details className="rounded-xl border px-3 open:pb-3">
      <summary className={"flex min-h-11 cursor-pointer items-center "
        + "text-sm font-medium underline"}
      data-testid={`edit-${ad.id}`}>{t("editTitle")}</summary>
      <form action={editAd} className="grid gap-2">
        <input type="hidden" name="order" value={order} />
        <input type="hidden" name="plan" value={plan} />
        <input type="hidden" name="creative" value={ad.id} />
        {ad.text.en ? <label className={SM}>{t("english")}<textarea
          name="en" required dir="ltr" maxLength={200}
          defaultValue={ad.text.en} className={BOX} /></label> : null}
        {ad.text.ar ? <label className={SM}>{t("arabic")}<textarea
          name="ar" required dir="rtl" maxLength={200}
          defaultValue={ad.text.ar} className={BOX} /></label> : null}
        {ad.search ? LISTS.map(([k, label]) => <label key={k}
          className={SM}>{t(label)} <span className="text-ink-2">
            {t("oneEach")}</span><textarea name={k} required dir="auto"
            rows={4} defaultValue={ad.search![k].join("\n")}
            className={BOX} /></label>) : null}
        <Button type="submit" variant="outline">{t("save")}</Button>
      </form></details> : null}
  </div>;
}
