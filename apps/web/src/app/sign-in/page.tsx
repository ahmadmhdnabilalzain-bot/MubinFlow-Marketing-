import { getTranslations } from "next-intl/server";
import { redirect } from "next/navigation";
import { devSignIn } from "../auth-actions";
import { sendSignInCode, verifySignInCode } from "./actions";
import { Button } from "../../components/ui/button";
import { Card } from "../../components/ui/card";
import { LangSwitch } from "../../components/lang-switch";
import { config, ConfigError, kit } from "../../server/host";
import { authOf, scriptedCode } from "../../server/auth";
import { currentSeat } from "../../server/seat";
import { pageTitle } from "../../lib/page-title";

export const generateMetadata = pageTitle("signIn");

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
  return <div className={
    "mx-auto flex min-h-dvh max-w-md flex-col "
    + "justify-center gap-6 px-4 py-10"
  }>
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2 font-semibold">
        <span aria-hidden className={
          "grid size-9 place-items-center rounded-lg bg-accent "
          + "text-accent-ink"
        }>M</span>
        {brand}
      </div>
      <LangSwitch />
    </div>
    <div>
      <h1 className="text-3xl font-semibold tracking-tight">{t("title")}</h1>
      <p className="mt-2 text-ink-2">{t("lead")}</p>
    </div>
    {error ? <p role="alert" className={
      "rounded-xl bg-bad-wash px-4 py-3 text-sm text-bad"
    }>{t(`error.${error}` as never)}</p> : null}
    {problem ? <p role="alert" className={
      "rounded-xl bg-bad-wash px-4 py-3 text-sm text-bad"
    }>{problem}</p> : null}
    {!connected && !problem ? <Card role="status">{t("notConnected")}</Card>
      : null}
    {auth ? <Card>
      <h2 className="mb-1 text-base font-semibold">{t("emailTitle")}</h2>
      {sent && who ? <form action={verifySignInCode} data-testid="code-sent"
        className="flex flex-col gap-3">
        <p className="font-medium">{t("sentTitle")}</p>
        <p className="text-sm text-ink-2">{t("sentLead")}</p>
        <input type="hidden" name="email" value={who} />
        <label className="text-sm" htmlFor="code">{t("code")}</label>
        <input id="code" name="code" required inputMode="numeric"
          autoComplete="one-time-code" dir="ltr" pattern="[0-9]{6,8}"
          className="min-h-11 rounded-xl border border-line bg-card px-3"
        />
        {auth.scripted && code ? <p className="text-xs text-ink-3"
          data-testid="scripted-code">{t("scriptedNote", { code })}</p>
          : null}
        <Button type="submit">{t("check")}</Button>
      </form>
        : <form action={sendSignInCode} className="flex flex-col gap-3">
          <p className="text-sm text-ink-2">{t("emailLead")}</p>
          <label className="text-sm" htmlFor="email">{t("email")}</label>
          <input id="email" name="email" type="email" required
            autoComplete="email" inputMode="email" dir="ltr"
            className="min-h-11 rounded-xl border border-line bg-card px-3"
          />
          <Button type="submit">{t("send")}</Button>
        </form>}
      <p className="mt-3 text-xs text-ink-3">{t("googleNote")}</p>
    </Card> : null}
    {dev.length > 0 ? <Card>
      <p className="mb-1 text-sm font-medium">{t("devTitle")}</p>
      <p className="mb-3 text-xs text-ink-3">{t("devNote")}</p>
      <form action={devSignIn} className="flex flex-col gap-3">
        <label className="text-sm" htmlFor="person">{t("person")}</label>
        <select id="person" name="person" required
          className="min-h-11 rounded-xl border border-line bg-card px-3">
          {dev.map((p) => <option key={p.key} value={p.key}>{p.label}</option>)}
        </select>
        <Button type="submit">{t("continue")}</Button>
      </form>
    </Card> : null}
  </div>;
}
