import { getTranslations } from "next-intl/server";
import { redirect } from "next/navigation";
import { devSignIn } from "../auth-actions";
import { sendSignInCode, verifySignInCode } from "./actions";
import { Card, Field, Input } from "../../components/app";
import { Select } from "../../components/client/select";
import { Submit } from "../../components/client/submit";
import { AuthFrame } from "../../components/auth-frame";
import { config, ConfigError, kit } from "../../server/host";
import { authOf, scriptedCode } from "../../server/auth";
import { currentSeat } from "../../server/seat";
import { pageTitle } from "../../lib/page-title";

export const generateMetadata = pageTitle("signIn");

const alert = "app-t-label m-0 rounded-app-control bg-app-bad-wash px-4 "
  + "py-3 !text-app-bad shadow-app-ring";

export default async function SignIn({ searchParams }:
  { searchParams: Promise<{ error?: string; sent?: string;
    for?: string }> }) {
  if (await currentSeat()) redirect("/");
  const t = await getTranslations("signIn");
  const { error, sent, for: who } = await searchParams;
  const code = who ? scriptedCode(who) : undefined;
  const brand = (await getTranslations("shell"))("brand");
  let dev: { key: string; label: string }[] = [];
  let connected = false;
  let problem: string | null = null;
  let auth: ReturnType<typeof authOf> = null;
  try {
    const c = config();
    auth = authOf(c);
    connected = c.devSignIn || auth !== null;
    if (c.devSignIn) {
      dev = (await kit()).people().map((p) => ({ key: p.key,
        label: `${p.signer.name} · ${p.signer.role}` }));
    }
  } catch (e) {
    problem = e instanceof ConfigError ? e.message : String(e);
  }
  return <AuthFrame brand={brand} title={t("title")} lead={t("lead")}
    narrow>
    {error ? <p role="alert" className={alert}>
      {t(`error.${error}` as never)}</p> : null}
    {problem ? <p role="alert" className={alert}>{problem}</p> : null}
    {!connected && !problem ? <Card role="status">
      <p className="app-t-body">{t("notConnected")}</p></Card> : null}
    {auth ? <Card>
      <h2 className="app-t-h3 mb-1">{t("emailTitle")}</h2>
      {sent && who ? <form action={verifySignInCode} data-testid="code-sent"
        className="mt-3 flex flex-col gap-4">
        <div>
          <p className="app-t-label">{t("sentTitle")}</p>
          <p className="app-t-small mt-0.5">{t("sentLead")}</p></div>
        <input type="hidden" name="email" value={who} />
        <Field id="code" label={t("code")}>
          <Input name="code" required inputMode="numeric"
            autoComplete="one-time-code" dir="ltr" pattern="[0-9]{6,8}"
            className="text-center tracking-[0.3em]" /></Field>
        {auth.scripted && code ? <p className="app-t-caption"
          data-testid="scripted-code">{t("scriptedNote", { code })}</p>
          : null}
        <Submit size="lg" block>{t("check")}</Submit>
      </form>
        : <form action={sendSignInCode} className="mt-3 flex flex-col gap-4">
          <p className="app-t-small">{t("emailLead")}</p>
          <Field id="email" label={t("email")}>
            <Input name="email" type="email" required autoComplete="email"
              inputMode="email" dir="ltr" /></Field>
          <Submit size="lg" block>{t("send")}</Submit>
        </form>}
      <p className="app-t-caption mt-4">{t("googleNote")}</p>
    </Card> : null}
    {dev.length > 0 ? <Card>
      <h2 className="app-t-h3">{t("devTitle")}</h2>
      <p className="app-t-small mb-4 mt-0.5">{t("devNote")}</p>
      <form action={devSignIn} className="flex flex-col gap-4">
        <Field id="person" label={t("person")}>
          <Select name="person" required>
            {dev.map((p) => <option key={p.key} value={p.key}>
              {p.label}</option>)}</Select></Field>
        <Submit size="lg" block variant="secondary">
          {t("continue")}</Submit>
      </form>
    </Card> : null}
  </AuthFrame>;
}
