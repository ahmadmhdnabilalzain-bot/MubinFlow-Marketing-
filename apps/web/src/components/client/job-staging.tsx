"use client";
// The client's private link to the site being built: the address, a
// phone and a desktop view, and an English and an Arabic page. The
// link opens behind the review login; the frame shows the page the
// way a visitor will see it.
import { useState } from "react";
import { stagingPage, type Staging } from "../../lib/job-stage";
import { Card } from "../ui/card";

export type StagingLabels = { title: string; lead: string; open: string;
  phone: string; desktop: string; english: string; arabic: string;
  frame: string; note: string };

const pill = (on: boolean) => "min-h-11 rounded-full border px-4 text-sm "
  + (on ? "border-accent bg-accent-wash text-accent"
    : "border-line text-ink-2");

export function JobStaging({ staging, labels }:
  { staging: Staging; labels: StagingLabels }) {
  const [view, setView] = useState<"phone" | "desktop">("phone");
  const has = (l: "en" | "ar") => staging.pages.some((p) => p.lang === l);
  const [lang, setLang] = useState<"en" | "ar">(has("en") ? "en" : "ar");
  const href = stagingPage(staging, lang);
  return <Card data-testid="staging">
    <h2 className="text-lg font-semibold">{labels.title}</h2>
    <p className="text-sm text-ink-2">{labels.lead}</p>
    <a data-testid="staging-link" href={href} target="_blank"
      rel="noopener noreferrer" className={"mt-2 flex min-h-11 items-center "
        + "break-all font-medium text-accent"}>{labels.open}</a>
    <div className="mt-2 flex flex-wrap gap-2">
      <div role="group" aria-label={labels.phone + " / " + labels.desktop}
        className="flex gap-2">
        {(["phone", "desktop"] as const).map((v) => <button key={v}
          type="button" data-testid={`view-${v}`} aria-pressed={view === v}
          onClick={() => setView(v)} className={pill(view === v)}>
          {labels[v]}</button>)}</div>
      {has("en") && has("ar") ? <div role="group" className="flex gap-2"
        aria-label={labels.english + " / " + labels.arabic}>
        {(["en", "ar"] as const).map((l) => <button key={l} type="button"
          data-testid={`lang-${l}`} aria-pressed={lang === l}
          onClick={() => setLang(l)} className={pill(lang === l)}>
          {l === "en" ? labels.english : labels.arabic}</button>)}</div>
        : null}
    </div>
    <div className="mt-3 flex justify-center overflow-hidden rounded-xl "
      data-testid="staging-stage">
      <iframe key={`${view}-${lang}`} title={labels.frame} src={href}
        data-view={view} loading="lazy" referrerPolicy="no-referrer"
        className={"h-[28rem] max-w-full border border-line bg-wash "
          + (view === "phone" ? "w-[390px]" : "w-[1100px]")} />
    </div>
    <p className="mt-2 text-xs text-ink-3">{labels.note}</p>
  </Card>;
}
