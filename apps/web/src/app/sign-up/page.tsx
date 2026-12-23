import { MARKETING_TERMS_POINTS } from "@payroll/marketing-signup";
import { getTranslations } from "next-intl/server";
import Link from "next/link";
import { Check } from "lucide-react";
import { Submit } from "../../components/client/submit";
import {
  Card, Field, Frame, Problem,
} from "../../components/signup/frame";
import { ConfigError } from "../../server/host";
import { signupWorld } from "../../server/signup";
import { checkCode, finish, sendCode } from "./actions";
import { typed } from "./typed";
import { pageTitle } from "../../lib/page-title";
import { signUpLanding } from "../../lib/start-route";
import { Honeypot } from "../../components/signup/honeypot";

export const generateMetadata = pageTitle("signUp");
type Q = Record<string, string | undefined>;

const sheet = "rounded-app-control bg-app-sunken p-4 app-t-small";

export default async function SignUp({ searchParams }:
  { searchParams: Promise<Q> }) {
  const q = await searchParams;
  const t = await getTranslations("signup");
  let w: Awaited<ReturnType<typeof signupWorld>>;
  try { w = await signupWorld(); } catch (e) {
    // a start-up fault says what to set; it is never a bare 500
    return <Frame title={t("email.title")} lead={t("email.lead")}
      step={{ n: 1, total: 3 }}>
      {e instanceof ConfigError
        ? <p role="alert" className={sheet}>{e.message}</p>
        : <Problem code="other" />}</Frame>;
  }
  const a = await getTranslations("app.auth");
  const step = q.step === "code" && q.proof ? "code"
    : q.step === "business" && q.email && q.proof ? "business" : "email";
  const { terms, privacy } = w.texts;
  const landing = signUpLanding(q.next);
  const keepNext = landing ? <input type="hidden" name="next"
    value={landing} /> : null;
  // the scripted code is shown in development only, never live
  const scripted = process.env.NODE_ENV === "production" ? undefined
    : w.proof.sent.find((s) => s.proof === q.proof);
  const was = step === "business" && q.error ? await typed() : null;
  const n = step === "email" ? 1 : step === "code" ? 2 : 3;
  return <Frame title={t("email.title")} lead={t("email.lead")}
    step={{ n, total: 3 }}>
    {q.error ? <Problem code={q.error} /> : null}
    {step === "email" ? <Card>
      <form action={sendCode} className="flex flex-col gap-4">
        <Honeypot />
        {keepNext}
        <Field id="email" label={t("email.field")} type="email" required
          autoComplete="email" dir="ltr" />
        <Submit size="lg" block>{t("email.send")}</Submit>
      </form>
      <p className="app-t-small mt-4">{a("haveAccount")}{" "}
        <Link href="/sign-in" className={"app-focus font-medium "
          + "text-app-ink underline underline-offset-4"}>
          {a("goSignIn")}</Link></p></Card> : null}
    {step === "code" ? <Card>
      <form action={checkCode} className="flex flex-col gap-4">
        <Honeypot />
        {keepNext}
        <input type="hidden" name="proof" value={q.proof} />
        <Field id="code" label={t("code.field")} inputMode="numeric"
          required autoComplete="one-time-code" dir="ltr" />
        {scripted ? <p className="app-t-caption"
          data-testid="scripted-note">{t("code.scripted",
            { code: scripted.code })}</p> : null}
        <Submit size="lg" block>{t("code.check")}</Submit>
      </form>
      <p className="app-t-small mt-4">
        <Link href="/sign-up" className={"app-focus font-medium "
          + "text-app-ink underline underline-offset-4"}>
          {a("otherEmail")}</Link></p></Card> : null}
    {step === "business" ? <Card>
      <form action={finish} className="flex flex-col gap-4">
        <Honeypot />
        {keepNext}
        <input type="hidden" name="email" value={q.email} />
        <input type="hidden" name="proof" value={q.proof} />
        <input type="hidden" name="terms" value={terms.version} />
        <input type="hidden" name="privacy" value={privacy.version} />
        <Field id="business" label={t("business.field")} required
          defaultValue={was?.business} />
        <Field id="mobile" label={t("business.mobile")} type="tel"
          required autoComplete="tel" inputMode="tel" dir="ltr"
          placeholder="05x xxx xxxx" defaultValue={was?.mobile} />
        <section aria-label={t("terms.title")} data-testid="plain-terms"
          className={sheet}>
          <h2 className="app-t-h3">{t("terms.title")}</h2>
          <ul className="m-0 mt-3 grid list-none gap-2.5 p-0">
            {MARKETING_TERMS_POINTS.map((p) => <li key={p.id}
              className="flex items-start gap-2.5">
              <Check size={16} aria-hidden className={
                "mt-1 shrink-0 text-app-ok"} strokeWidth={2.5} />
              <span>{p.en.map((_, i) => t(`terms.${p.id}_${i + 1}`))
                .join(" ")}</span></li>)}
          </ul>
        </section>
        <p className="app-t-body m-0">{t("business.read")}</p>
        {[terms, privacy].map((x) => <details key={x.id} id={x.id}
          className={`${sheet} group`}>
          <summary className={"app-focus flex min-h-11 cursor-pointer "
            + "items-center font-medium text-app-ink"}>
            {x.title} ({t("business.version", { v: x.version })})
          </summary>
          {x.placeholder ? <p role="note" className="mt-2 font-medium">
            {t("business.placeholder")}</p> : null}
          <p dir="auto" className="mt-2 whitespace-pre-wrap">{x.body}</p>
        </details>)}
        <label className={"flex min-h-11 cursor-pointer items-start "
          + "gap-3 app-t-body"}>
          <input type="checkbox" name="accept" required className={
            "mt-0.5 size-5 shrink-0 accent-[var(--app-ink)]"} />
          {t("business.accept")}
        </label>
        <Submit size="lg" block>{t("business.continue")}</Submit>
      </form></Card> : null}
  </Frame>;
}
