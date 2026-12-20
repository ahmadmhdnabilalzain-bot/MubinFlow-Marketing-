"use client";
// The client's private link to the site being built: the address, a
// phone and a desktop view, and an English and an Arabic page. The
// link opens behind the review login; the frame shows the page the
// way a visitor will see it.
import { useState } from "react";
import { ExternalLink } from "lucide-react";
import { stagingPage, type Staging } from "../../lib/job-stage";
import { Button } from "../app/button";
import { Card, CardHeader } from "../app/card";
import { cn } from "../../lib/cn";

export type StagingLabels = { title: string; lead: string; open: string;
  phone: string; desktop: string; english: string; arabic: string;
  frame: string; note: string; trouble: string };

/** Two or three choices as one segmented control, 44 px on a phone. */
function Seg({ label, children }: { label: string;
  children: React.ReactNode }) {
  return <div role="group" aria-label={label}
    className="inline-flex rounded-full bg-app-sunken p-0.5">{children}</div>;
}

const seg = (on: boolean) => cn("app-focus min-h-11 rounded-full px-4 "
  + "text-[0.9375rem] font-medium transition-colors "
  + "duration-(--app-dur-fast) md:min-h-9 ar:text-[1.0625rem]",
on ? "bg-app-surface text-app-ink shadow-app-ring"
  : "text-app-text-2 hover:text-app-ink");

export function JobStaging({ staging, labels }:
  { staging: Staging; labels: StagingLabels }) {
  const [view, setView] = useState<"phone" | "desktop">("phone");
  const has = (l: "en" | "ar") => staging.pages.some((p) => p.lang === l);
  const [lang, setLang] = useState<"en" | "ar">(has("en") ? "en" : "ar");
  const href = stagingPage(staging, lang);
  return <Card data-testid="staging">
    <CardHeader level={2} title={labels.title} hint={labels.lead} />
    <Button asChild variant="secondary" size="sm" className="mb-4">
      <a data-testid="staging-link" href={href} target="_blank"
        rel="noopener noreferrer">{labels.open}
        <ExternalLink size={15} aria-hidden /></a></Button>
    <div className="flex flex-wrap gap-3">
      <Seg label={labels.phone + " / " + labels.desktop}>
        {(["phone", "desktop"] as const).map((v) => <button key={v}
          type="button" data-testid={`view-${v}`} aria-pressed={view === v}
          onClick={() => setView(v)} className={seg(view === v)}>
          {labels[v]}</button>)}</Seg>
      {has("en") && has("ar") ? <Seg label={labels.english + " / "
        + labels.arabic}>
        {(["en", "ar"] as const).map((l) => <button key={l} type="button"
          data-testid={`lang-${l}`} aria-pressed={lang === l}
          onClick={() => setLang(l)} className={seg(lang === l)}>
          {l === "en" ? labels.english : labels.arabic}</button>)}</Seg>
        : null}
    </div>
    <div className={"mt-4 flex justify-center overflow-hidden "
      + "rounded-app-control bg-app-sunken p-3"} data-testid="staging-stage">
      <iframe key={`${view}-${lang}`} title={labels.frame} src={href}
        data-view={view} referrerPolicy="no-referrer"
        className={cn("h-[34rem] max-w-full rounded-app-sm md:h-[42rem] "
          + "bg-app-surface "
          + "shadow-app-ring", view === "phone" ? "w-[390px]"
          : "w-[1100px]")} />
    </div>
    <p className="app-t-caption mt-3">{labels.note}</p>
    <p data-testid="staging-trouble" className="app-t-caption mt-1">
      <a href={href} target="_blank" rel="noopener noreferrer" className={
        "app-focus underline underline-offset-4"}>{labels.trouble}</a></p>
  </Card>;
}
