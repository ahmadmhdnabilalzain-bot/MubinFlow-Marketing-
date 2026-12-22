import { getLocale, getTranslations } from "next-intl/server";
import Link from "next/link";
import { ArrowLeft, ChevronDown, CircleCheck } from "lucide-react";
import { Card, CardHeader, LanguageSwitch } from "../../components/app";
import { currentSeat } from "../../server/seat";
import { supportPrefill } from "../../server/data/support";
import { pageTitle } from "../../lib/page-title";
import { SERVICE_CHATS } from "../../lib/service-chats";
import { SupportForm, type FormWords } from "./form";

export const generateMetadata = pageTitle("support");

const FAQ = ["pay", "concepts", "third", "locked", "rounds", "facts",
  "inside", "languages", "delivery", "posts", "reminders", "silence",
  "refund", "signin"] as const;
const SERVICES = SERVICE_CHATS.filter((s) => s.launch && s.route);

type T = Awaited<ReturnType<typeof getTranslations>>;
/** An answer is kept as short lines (a1, a2, ...); read as one. */
const answer = (t: T, k: string) => [1, 2, 3, 4]
  .filter((n) => t.has(`faq.${k}.a${n}` as never))
  .map((n) => t(`faq.${k}.a${n}` as never)).join(" ");

/** The support page (LEDGER 4rm): the questions clients ask, and a form
 * for a complaint or a related matter. Open to a visitor and to a
 * signed-in client, who finds their e-mail and orders filled in. */
export default async function Support({ searchParams }: {
  searchParams: Promise<{ r?: string; e?: string }> }) {
  const q = await searchParams;
  const t = await getTranslations("support");
  const locale = (await getLocale()) === "ar" ? "ar" as const
    : "en" as const;
  const seat = await currentSeat();
  const mine = seat?.client ? await supportPrefill(seat, seat.client)
    : null;
  const home = seat ? (seat.client ? "/client" : "/operator") : "/sign-in";
  const w: FormWords = { topic: t("topic"), topicPick: t("topicPick"),
    topics: Object.fromEntries(["complaint", "payment", "delivery",
      "account", "other"].map((k) => [k, t(`topics.${k}`)])),
    order: t("order"), orderNone: t("orderNone"), email: t("email"),
    emailHint: t("emailHint"), emailSaved: t("emailSaved"),
    message: t("message"), messageHint: t("messageHint"),
    send: t("send") };
  const err = q.e ? (["bad-input", "bad-email", "too-many", "too-long"]
    .includes(q.e) ? q.e : "other") : null;
  const refusal = await getTranslations("refusal");
  return <main className={"app-scope rise mx-auto max-w-3xl px-4 pb-24 "
    + "pt-6 md:px-8"}>
    <div className="flex flex-wrap items-center justify-between gap-3">
      <Link href={home} className={"app-focus app-t-small inline-flex "
        + "min-h-11 min-w-11 items-center gap-1.5"} data-testid="back">
        <ArrowLeft size={16} aria-hidden className="rtl:rotate-180" />
        {t("back")}</Link>
      <LanguageSwitch locale={locale} label={t("title")} />
    </div>
    <h1 className="app-t-h1 mt-6">{t("title")}</h1>
    <p className="app-t-lead mt-1">{t("lead")}</p>
    <section aria-labelledby="faq" className="mt-8">
      <h2 id="faq" className="app-t-h2">{t("faqTitle")}</h2>
      <Card className="mt-3 divide-y divide-app-line p-0" data-testid="faq">
        {FAQ.map((k) => <details key={k} className="group px-5 py-4">
          <summary className={"app-focus app-t-h3 flex min-h-11 "
            + "cursor-pointer list-none items-center justify-between gap-3"}>
            {t(`faq.${k}.q`)}<ChevronDown size={18} aria-hidden className={
              "shrink-0 text-app-text-3 transition-transform "
              + "group-open:rotate-180 motion-reduce:transition-none"} />
          </summary>
          <p className="app-t-body mt-2 text-app-text-2">{answer(t, k)}</p>
          {k === "inside" ? <ul className="mt-2 flex flex-wrap gap-2"
            aria-label={t("startOther")}>{SERVICES.map((sv) => <li key={sv.id}>
              <Link href={`/start?service=${sv.id}`} className={"app-focus "
                + "app-t-small inline-flex min-h-11 items-center rounded-full "
                + "bg-app-sunken px-4 underline-offset-2 hover:underline"}>
                {sv.name[locale]}</Link></li>)}</ul> : null}
        </details>)}
      </Card>
    </section>
    <section aria-labelledby="write" className="mt-10">
      <h2 id="write" className="app-t-h2">{t("formTitle")}</h2>
      <p className="app-t-small mt-1">{t("formLead")}</p>
      {q.r === "ok" ? <Card className="mt-4" role="status"
        data-testid="sent"><CardHeader title={t("sentTitle")}
          hint={t("sentBody")} action={<CircleCheck size={20} aria-hidden
            className="text-app-ok" />} /></Card> : <Card className="mt-4">
        {err ? <p role="alert" className="app-t-small mb-4 text-app-bad">
          {err === "too-long" ? refusal("too-long")
            : t(`error.${err}`)}</p> : null}
        <SupportForm w={w} email={mine ? mine.email : null}
          orders={mine?.orders ?? []} error={err} />
      </Card>}
    </section>
  </main>;
}
