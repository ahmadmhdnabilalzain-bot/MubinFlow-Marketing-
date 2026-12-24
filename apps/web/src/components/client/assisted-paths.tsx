// The ways to connect the domain, as one choice in this order: the
// provider's own grant or invite, then the picture guide, then the
// assisted path, which is offered when the client asks or a stuck
// ticket at the hosting step has come in (LEDGER 4np). The login form
// is the only place the client gives a login; it is never the chat.
import { getTranslations } from "next-intl/server";
import { sendHelp } from "../../app/client/actions";
import {
  keepLogin, sendCode, startAssisted,
} from "../../app/client/job/[job]/actions";
import type { JobView } from "../../server/data/mine-job";
import { AutoRefresh } from "./auto-refresh";
import { Button } from "../ui/button";
import { Field, Input } from "./form";

export async function AssistedPaths({ v, job, user }: { v: JobView;
  job: string; user?: string | undefined }) {
  const t = await getTranslations("me.assisted");
  const hidden = <input type="hidden" name="job" value={job} />;
  const agent = await getTranslations("me.agent");
  const a = v.paths.find((p) => p.id === "assisted");
  const st = v.assisted;
  return <div data-testid="paths" className="mt-4 text-sm">
    <h3 className="font-medium">{t("title")}</h3>
    <ol className="mt-1 list-decimal ps-5">{v.paths.map((p) =>
      <li key={p.id} data-path={p.id} data-available={String(p.available)}>
        {t(`path.${p.id}` as never)}</li>)}</ol>
    {a?.available ? <div data-testid="assisted" className="mt-3 grid gap-3">
      <p>{["promise1", "promise2", "promise3", "promise4"].map((k) =>
        t(k as never)).join(" ")}</p>
      {st?.state === "running" ? <><AutoRefresh />
        <p role="status" data-testid="assisted-running">{t("running")}</p>
      </> : null}
      {st?.state === "needs-code" ? <><AutoRefresh />
        <form action={sendCode} data-testid="code-form" className={
          "grid gap-3"}>{hidden}
        <Field label={t("code")} hint={t("codeHint")}>
          <Input name="code" dir="ltr" required autoComplete="off" />
        </Field><Button>{t("codeSend")}</Button></form></> : null}
      {st?.report ? <p data-testid="assisted-report">{st.report.passed
        ? t("done", { n: st.report.recordsAdded })
        : agent("stopped")}{" "}
        {t("changePassword")}</p> : null}
      {!st || st.state === "stopped" ? <form action={keepLogin}
        data-testid="login-form" className="grid gap-3">{hidden}
        <Field label={t("user")}><Input name="user" dir="ltr" required
          autoComplete="off" key={user ?? ""} defaultValue={user ?? ""} />
        </Field>
        <Field label={t("pass")} hint={t("passHint")}>
          <Input name="pass" type="password" dir="ltr" required
            autoComplete="off" /></Field>
        <Button>{t("keep")}</Button></form> : null}
      {!st || st.state === "stopped" ? <form action={startAssisted}>{hidden}
        <Button data-testid="assisted-start">{t("start")}</Button>
      </form> : null}
    </div> : a ? <form action={sendHelp} data-testid="ask-assisted"
      className="mt-3">
      <input type="hidden" name="kind" value="stuck" />
      <input type="hidden" name="page" value={`/client/job/${job}`} />
      <input type="hidden" name="words" value={t("askWords")} />
      <Button>{t("ask")}</Button></form> : null}
  </div>;
}
