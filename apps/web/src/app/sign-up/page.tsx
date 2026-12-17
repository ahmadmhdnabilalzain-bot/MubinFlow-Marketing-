import { MARKETING_TERMS_POINTS } from "@payroll/marketing-signup";
import { getTranslations } from "next-intl/server";
import { Button } from "../../components/ui/button";
import {
  Card, Field, Frame, Problem,
} from "../../components/signup/frame";
import { signupWorld } from "../../server/signup";
import { checkCode, finish, sendCode } from "./actions";
import { pageTitle } from "../../lib/page-title";

export const generateMetadata = pageTitle("signUp");
type Q = Record<string, string | undefined>;

export default async function SignUp({ searchParams }:
  { searchParams: Promise<Q> }) {
  const q = await searchParams;
  const w = await signupWorld();
  const t = await getTranslations("signup");
  const step = q.step === "code" && q.proof ? "code"
    : q.step === "business" && q.email ? "business" : "email";
  const { terms, privacy } = w.texts;
  const scripted = w.proof.sent.find((s) => s.proof === q.proof);
  return <Frame title={t("email.title")} lead={t("email.lead")}>
    {q.error ? <Problem code={q.error} /> : null}
    {step === "email" ? <Card>
      <form action={sendCode} className="flex flex-col gap-3">
        <Field id="email" label={t("email.field")} type="email" required
          autoComplete="email" dir="ltr" />
        <Button type="submit">{t("email.send")}</Button>
      </form></Card> : null}
    {step === "code" ? <Card>
      <form action={checkCode} className="flex flex-col gap-3">
        <input type="hidden" name="proof" value={q.proof} />
        <Field id="code" label={t("code.field")} inputMode="numeric"
          required autoComplete="one-time-code" dir="ltr" />
        {scripted ? <p className="text-xs text-ink-3"
          data-testid="scripted-note">{t("code.scripted",
            { code: scripted.code })}</p> : null}
        <Button type="submit">{t("code.check")}</Button>
      </form></Card> : null}
    {step === "business" ? <Card>
      <form action={finish} className="flex flex-col gap-3">
        <input type="hidden" name="email" value={q.email} />
        <input type="hidden" name="terms" value={terms.version} />
        <input type="hidden" name="privacy" value={privacy.version} />
        <Field id="business" label={t("business.field")} required />
        <Field id="mobile" label={t("business.mobile")} type="tel"
          required autoComplete="tel" inputMode="tel" dir="ltr"
          placeholder="05x xxx xxxx" />
        <section aria-label={t("terms.title")} data-testid="plain-terms"
          className="rounded-xl border border-line p-3 text-sm">
          <h2 className="font-medium">{t("terms.title")}</h2>
          <ul className="mt-2 list-disc ps-5">
            {MARKETING_TERMS_POINTS.map((p) => <li key={p.id}>
              {p.en.map((_, i) => t(`terms.${p.id}_${i + 1}`)).join(" ")}
            </li>)}
          </ul>
        </section>
        <p className="text-sm">{t("business.read")}</p>
        {[terms, privacy].map((x) => <details key={x.id} id={x.id}
          className="rounded-xl border border-line p-3 text-sm">
          <summary>{x.title} ({t("business.version", { v: x.version })})
          </summary>
          {x.placeholder ? <p role="note" className="mt-2 font-medium">
            {t("business.placeholder")}</p> : null}
          <p dir="auto" className="mt-2 whitespace-pre-wrap">{x.body}</p>
        </details>)}
        <label className="flex items-start gap-2 text-sm">
          <input type="checkbox" name="accept" required className="mt-1" />
          {t("business.accept")}
        </label>
        <Button type="submit">{t("business.continue")}</Button>
      </form></Card> : null}
  </Frame>;
}
