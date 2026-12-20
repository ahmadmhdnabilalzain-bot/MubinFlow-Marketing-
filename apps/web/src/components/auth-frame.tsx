import { getLocale, getTranslations } from "next-intl/server";
import { Check } from "lucide-react";
import { LanguageSwitch } from "./app";

/** The frame of the doors (sign-in, sign-up): from desktop width a
 * brand panel on one side and the form on the other; on a phone the
 * form first, with the brand as a slim strip. `step` (n of total)
 * shows where a short flow stands. */
export async function AuthFrame({ brand, title, lead, children, narrow,
  step }: { brand: string; title: string; lead?: string;
  children: React.ReactNode; narrow?: boolean;
  step?: { n: number; total: number } }) {
  const t = await getTranslations("shell");
  const a = await getTranslations("app.auth");
  const locale = (await getLocale()) === "ar" ? "ar" as const : "en" as const;
  const mark = (cls: string) => <span aria-hidden className={
    `grid size-9 place-items-center rounded-app-sm font-semibold ${cls}`
  }>M</span>;
  return <div className={"app-scope min-h-dvh bg-app-canvas text-app-ink "
    + "lg:grid lg:grid-cols-[5fr_6fr] lg:rtl:grid-cols-[6fr_5fr]"}>
    <aside className={
      "relative isolate hidden flex-col justify-between overflow-hidden "
      + "bg-app-ink p-12 text-app-on-ink lg:flex lg:rtl:order-last "
      + "before:absolute before:-z-10 before:-top-32 before:-end-24 "
      + "before:size-[28rem] "
      + "before:rounded-full before:bg-app-mark/20 before:blur-3xl"}>
      <div className="flex items-center gap-3 text-[1.0625rem] font-semibold">
        {mark("bg-app-on-ink text-app-ink")}{brand}</div>
      <div>
        <p className={"max-w-md text-[2.75rem] font-semibold "
          + "leading-[1.12] ar:leading-[1.6]"}>{t("brandLine")}</p>
        <ul className="m-0 mt-10 grid max-w-md list-none gap-4 p-0">
          {(["point1", "point2", "point3"] as const).map((k) =>
            <li key={k} className="flex items-start gap-3 opacity-90">
              <span aria-hidden className={
                "mt-0.5 grid size-6 shrink-0 place-items-center "
                + "rounded-full bg-app-mark text-[oklch(0.2_0_0)]"
              }><Check size={14} strokeWidth={3} /></span>{t(k)}</li>)}
        </ul>
      </div>
      <p className={"m-0 text-[0.8125rem] opacity-70 "
        + "ar:text-[0.9375rem]"}>{a("private")}</p>
    </aside>
    <div className="flex min-h-dvh flex-col">
      <header className={
        "mx-auto flex w-full max-w-md items-center justify-between "
        + "gap-3 px-4 pt-4 lg:max-w-none lg:justify-end lg:px-12 lg:pt-6"}>
        <div className={"flex min-w-0 items-center gap-2.5 "
          + "text-[0.9375rem] font-semibold lg:hidden"}>
          {mark("bg-app-ink text-app-on-ink")}
          <span className="hidden truncate min-[400px]:inline">
            {brand}</span></div>
        <LanguageSwitch locale={locale} label={t("language")} />
      </header>
      <main id="main" className="flex flex-1 flex-col px-4 py-6 lg:px-12">
        <div className={`app-rise mx-auto flex w-full flex-1 flex-col `
          + `justify-center gap-6 py-6 ${narrow ? "max-w-md" : "max-w-xl"}`}>
          <div className={"relative overflow-hidden rounded-app-sheet "
            + "bg-app-ink p-6 text-app-on-ink shadow-app-float lg:hidden "
            + "before:absolute before:-top-20 before:-end-12 "
            + "before:size-56 before:rounded-full before:bg-app-mark/25 "
            + "before:blur-3xl"} data-testid="auth-hero">
            <p className={"relative m-0 text-[1.625rem] font-semibold "
              + "leading-[1.25] ar:leading-[1.6]"}>{t("brandLine")}</p>
          </div>
          <div>
            {step ? <Steps {...step} label={a("step", step)} /> : null}
            <h1 className="app-t-h1">{title}</h1>
            {lead ? <p className="app-t-lead mt-2">{lead}</p> : null}
          </div>
          {children}
        </div>
      </main>
    </div>
  </div>;
}

/** Three short bars and a caption: where the flow stands. */
function Steps({ n, total, label }: { n: number; total: number;
  label: string }) {
  return <div className="mb-5">
    <ol aria-hidden className="m-0 flex list-none gap-1.5 p-0">
      {Array.from({ length: total }, (_, i) => <li key={i} className={
        "h-1 flex-1 rounded-full "
        + (i < n ? "bg-app-ink" : "bg-app-line-strong")} />)}
    </ol>
    <p className="app-t-caption mt-2">{label}</p>
  </div>;
}
