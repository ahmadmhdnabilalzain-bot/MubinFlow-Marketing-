"use client";
// Keeps a person's words whole (LEDGER 4za). A browser `maxLength`
// drops the end of pasted text without a word; this lets every word in,
// says when there are more than can be kept, and holds the send until
// the person shortens them. The server refuses in words too.
import { useTranslations } from "next-intl";
import { useEffect, useState, type FormEvent, type ReactNode }
  from "react";
import { wordsLength, wordsMax, type WordsKind }
  from "@payroll/marketing-client-api/limits";

type Over = { box: HTMLTextAreaElement; length: number };

/** Shown only once there are too many words, so a page rendered on the
 * server needs no translations for it. */
function OverNote({ box, length, max }: Over & { max: number }) {
  const t = useTranslations("refusal");
  const said = t("too-long");
  useEffect(() => {
    box.setCustomValidity(said);
    return () => box.setCustomValidity("");
  }, [box, said]);
  return <p role="alert" className="app-t-small text-app-bad">
    {said} <span className="ltr-island">{length}/{max}</span>
  </p>;
}

export function WordGuard({ kind, children }:
  { kind: WordsKind; children: ReactNode }) {
  const [over, setOver] = useState<Over | null>(null);
  const max = wordsMax(kind);
  const check = (e: FormEvent<HTMLDivElement>) => {
    const box = e.target as HTMLTextAreaElement;
    if (box.tagName !== "TEXTAREA") return;
    const length = wordsLength(box.value);
    setOver(length > max ? { box, length } : null);
  };
  return <div onInput={check} className="grid gap-1">
    {children}
    {over ? <OverNote {...over} max={max} /> : null}
  </div>;
}
