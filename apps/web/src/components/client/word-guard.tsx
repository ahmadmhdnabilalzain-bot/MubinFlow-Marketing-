"use client";
// Keeps a person's words whole (LEDGER 4za). A browser `maxLength`
// drops the end of pasted text without a word; this lets every word in.
// Only past the abuse guard it holds the send and says to use a file or
// two messages; the words stay in the box. The server refuses too.
import { useTranslations } from "next-intl";
import { useEffect, useState, type FormEvent, type ReactNode }
  from "react";
import { CLIENT_WORDS_MAX, wordsLength }
  from "@payroll/marketing-client-api/limits";

type Over = { box: HTMLTextAreaElement; length: number };

/** Shown only once there are too many words, so a page rendered on the
 * server needs no translations for it. */
function OverNote({ box, length }: Over) {
  const t = useTranslations("refusal");
  const said = t("too-long");
  useEffect(() => {
    box.setCustomValidity(said);
    return () => box.setCustomValidity("");
  }, [box, said]);
  return <p role="alert" className="app-t-small text-app-bad">
    {said} <span className="ltr-island">{length}/{CLIENT_WORDS_MAX}</span>
  </p>;
}

export function WordGuard({ children }: { children: ReactNode }) {
  const [over, setOver] = useState<Over | null>(null);
  const check = (e: FormEvent<HTMLDivElement>) => {
    const box = e.target as HTMLTextAreaElement;
    if (box.tagName !== "TEXTAREA") return;
    const length = wordsLength(box.value);
    setOver(length > CLIENT_WORDS_MAX ? { box, length } : null);
  };
  return <div onInput={check} className="grid gap-1">
    {children}
    {over ? <OverNote {...over} /> : null}
  </div>;
}
