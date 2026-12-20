import { getTranslations } from "next-intl/server";
import { Card } from "../app";
import { Field as KitField, Input } from "../app";
import { AuthFrame } from "../auth-frame";

/** The page frame of the sign-up, checkout and invoice routes. */
export async function Frame({ title, lead, children, step }: {
  title: string; lead?: string; children: React.ReactNode;
  step?: { n: number; total: number } }) {
  const t = await getTranslations("signup");
  return <AuthFrame brand={t("brand")} title={title} narrow
    {...(lead ? { lead } : {})} {...(step ? { step } : {})}>
    {children}</AuthFrame>;
}

/** A refusal's code made a sentence in the reader's language. */
export async function Problem({ code }: { code: string }) {
  const t = await getTranslations("signup.error");
  return <p role="alert" dir="auto" className={
    "app-t-label m-0 rounded-app-control bg-app-bad-wash px-4 py-3 "
    + "!text-app-bad shadow-app-ring"}>
    {t.has(code as never) ? t(code as never) : t("other")}</p>;
}

export function Field({ id, label, ...p }: { id: string; label: string }
  & React.InputHTMLAttributes<HTMLInputElement>) {
  return <KitField id={id} label={label}>
    <Input name={id} {...p} /></KitField>;
}

export { Card };
