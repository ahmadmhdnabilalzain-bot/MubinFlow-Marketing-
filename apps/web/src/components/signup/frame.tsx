import { getTranslations } from "next-intl/server";
import { Card } from "../ui/card";
import { AuthFrame } from "../auth-frame";

/** The page frame of the sign-up, checkout and invoice routes. */
export async function Frame({ title, lead, children }: {
  title: string; lead?: string; children: React.ReactNode }) {
  const t = await getTranslations("signup");
  return <AuthFrame brand={t("brand")} title={title}
    {...(lead ? { lead } : {})}>{children}</AuthFrame>;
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
      + "border border-line bg-card px-3 transition-shadow "
      + "focus:border-accent focus:outline-none focus:ring-4 "
      + "focus:ring-accent/15"} />
  </div>;
}

export { Card };
