"use client";
import { useTranslations } from "next-intl";
import { CloudOff } from "lucide-react";
import { Button } from "../ui/button";

/** A page that failed to load: calm words, a way to try again, and no
 * stack, code or technical word (the digest is for support only). */
export function Problem({ error, reset }:
  { error: Error & { digest?: string }; reset: () => void }) {
  const t = useTranslations("states.problem");
  return <div role="alert" data-testid="problem" className={
    "mx-auto flex max-w-md flex-col items-center "
    + "rounded-[var(--radius-card-lg)] border border-line bg-card "
    + "px-6 py-12 text-center "
    + "shadow-[var(--shadow-card)]"
  }>
    <span aria-hidden className={
      "mb-4 grid size-14 place-items-center rounded-2xl bg-warn-wash "
      + "text-warn"
    }><CloudOff size={26} strokeWidth={1.75} /></span>
    <h1 className="text-xl font-semibold tracking-tight">{t("title")}</h1>
    <p className="mt-1 text-sm text-ink-2">{t("lead")}</p>
    <Button className="mt-6" onClick={reset}>{t("again")}</Button>
    {error.digest ? <p className="mt-4 text-xs text-ink-3">
      {t("ref")} <span className="ltr-island">{error.digest}</span></p>
      : null}
  </div>;
}
