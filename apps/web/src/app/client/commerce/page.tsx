import { getLocale } from "next-intl/server";
import { shownDir, shownLang }
  from "../../../../../../org/client-arabic/lines";
import { withBase } from "../../../lib/base-path";
import { isLocale } from "../../../i18n/config";
import { commerce } from "../../../server/commerce";
import { requireClientPerson } from "../../../server/seat";
import { Bookings, Orders } from "./lists";
import { PayCard } from "./pay-card";
import { SettingsForm } from "./settings-form";
import { wordsFor } from "./words";

export const dynamic = "force-dynamic";

/** The client's bookings, orders and the settings behind their public
 * pages: the seat's client, never one named in the address. */
export default async function Commerce({ searchParams }: {
  searchParams: Promise<{ r?: string; e?: string; field?: string;
    pay?: string }> }) {
  const seat = await requireClientPerson();
  const raw = await getLocale();
  const locale = isLocale(raw) ? raw : "en";
  const say = wordsFor(locale);
  const q = await searchParams;
  const got = await commerce();
  if (!got) return <h1 className="app-t-h1">{say("pageTitle")}</h1>;
  const { h, m } = got;
  const [lists, settings, typed, linked] = await Promise.all([
    m.ownerLists(h, seat.client), m.formSettings(h, seat.client),
    q.field !== undefined ? m.readDraft(h, seat.client) : undefined,
    m.readLink(h, seat.client)]);
  const closed = !m.originOf(h);
  const link = (p: string) => withBase(`/site/${seat.client}/${p}`);
  // English words are never set right to left (not yet gated in Arabic)
  const lang = shownLang(locale, "commerce-owner.save");
  const dir = shownDir(locale, "commerce-owner.save");
  return <div lang={lang} dir={dir} className="app-rise grid min-w-0 gap-4">
    <h1 className="app-t-h1">{say("pageTitle")}</h1>
    {q.r === "saved" && <p role="status">{say("saved")}</p>}
    {q.e && <p role="alert">
      {say(q.e === "refund" ? "refundFailed" : "actionFailed")}</p>}
    {q.field && <p role="alert">
      {say("notSaved", {
        field: /^[\w.]{1,80}$/.test(q.field) ? q.field : "" })}</p>}
    {closed && <p role="alert">{say("noOrigin")}</p>}
    {settings && !closed && <p className="app-t-small">{say("links")}:{" "}
      {settings.booking && <a className="underline" href={link("book")}>
        {link("book")}</a>}{" "}
      {settings.shop && <a className="underline" href={link("shop")}>
        {link("shop")}</a>}</p>}
    <h2 className="app-t-h2">{say("bookings")}</h2>
    <Bookings list={lists.bookings} say={say} locale={locale} />
    <h2 className="app-t-h2">{say("orders")}</h2>
    <Orders list={lists.orders} say={say} locale={locale}
      products={settings?.shop?.products ?? []} />
    <PayCard link={linked} error={q.pay} say={say} locale={locale} />
    <h2 className="app-t-h2">{say("settings")}</h2>
    <SettingsForm value={settings} say={say} locale={locale}
      typed={typed} />
  </div>;
}
