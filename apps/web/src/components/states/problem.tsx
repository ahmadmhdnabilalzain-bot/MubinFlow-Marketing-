"use client";
import { useTranslations } from "next-intl";
import { CloudOff } from "lucide-react";
import { Button, Card } from "../app";

/** A page that failed to load: calm words, a way to try again, and no
 * stack, code or technical word (the digest is for support only). */
export function Problem({ error, reset }:
  { error: Error & { digest?: string }; reset: () => void }) {
  const t = useTranslations("states.problem");
  return <Card role="alert" data-testid="problem" className={
    "app-rise mx-auto flex max-w-md flex-col items-center px-6 py-12 "
    + "text-center"}>
    <span aria-hidden className={
      "mb-4 grid size-11 place-items-center rounded-full "
      + "bg-app-warn-wash text-app-warn"
    }><CloudOff size={22} strokeWidth={1.75} /></span>
    <h1 className="app-t-h2">{t("title")}</h1>
    <p className="app-t-small mt-1 max-w-[34ch]">{t("lead")}</p>
    <Button className="mt-6" onClick={reset}>{t("again")}</Button>
    {error.digest ? <p className="app-t-caption mt-4">
      {t("ref")} <span className="ltr-island">{error.digest}</span></p>
      : null}
  </Card>;
}
