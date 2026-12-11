import { getTranslations } from "next-intl/server";
import { Card } from "../ui/card";
import { LangSwitch } from "../lang-switch";

/** The page frame of the sign-up, checkout and invoice routes. */
export async function Frame({ title, lead, children }: {
  title: string; lead?: string; children: React.ReactNode }) {
  const t = await getTranslations("signup");
  return <main className={"relative mx-auto flex min-h-dvh max-w-xl "
    + "flex-col gap-5 px-4 py-10"}>
    <div className="flex items-center gap-2 font-semibold">
      <span aria-hidden className={"grid size-9 place-items-center "
        + "rounded-lg bg-accent text-accent-ink"}>M</span>
      {t("brand")}
    </div>
    <div>
      <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
      {lead ? <p className="mt-2 text-ink-2">{lead}</p> : null}
    </div>
    {children}
    {/* Last in the page order, drawn at the top corner. */}
    <div className="absolute end-4 top-8"><LangSwitch /></div>
  </main>;
}

/** A refusal's code made a sentence in the reader's language. */
export async function Problem({ code }: { code: string }) {
  const t = await getTranslations("signup.error");
  return <p role="alert" dir="auto" className={
    "rounded-xl bg-bad-wash px-4 py-3 text-sm text-bad"}>
    {t.has(code as never) ? t(code as never) : t("other")}</p>;
}

export function Field({ id, label, ...p }: { id: string; label: string }
  & React.InputHTMLAttributes<HTMLInputElement>) {
  return <div className="flex flex-col gap-1.5">
    <label htmlFor={id} className="text-sm font-medium">{label}</label>
    <input id={id} name={id} {...p} className={"min-h-11 rounded-xl "
      + "border border-line bg-card px-3"} />
  </div>;
}

export { Card };
