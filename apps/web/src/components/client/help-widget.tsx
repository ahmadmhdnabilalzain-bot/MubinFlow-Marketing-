"use client";
// The help widget on every client page (LEDGER 4np): "I'm stuck" and
// "Raise a complaint". Each is a small form that opens a ticket on
// the job with this page, the step and the client's own words (the
// server names the step). No script is needed to send it.
import { CircleHelp } from "lucide-react";
import { usePathname, useSearchParams } from "next/navigation";
import { sendHelp } from "../../app/client/actions";
import { Textarea } from "../app/input";
import { Submit } from "./submit";
import { WordGuard }
  from "./word-guard";

export type HelpLabels = { open: string; title: string; stuck: string;
  complaint: string; words: string; send: string; sent: string;
  assisted: string; failed: string; card: string;
  lang: "en" | "ar" };

function Ask({ kind, label, l, page }: { kind: "stuck" | "complaint";
  label: string; l: HelpLabels; page: string }) {
  return <form action={sendHelp} data-testid={`help-${kind}`}
    className="grid gap-2.5">
    <input type="hidden" name="kind" value={kind} />
    <input type="hidden" name="page" value={page} />
    <input type="hidden" name="lang" value={l.lang} />
    <span className="app-t-label">{label}</span>
    <WordGuard kind="support">
      <Textarea name="words" required dir="auto" rows={3}
        aria-label={l.words} placeholder={l.words} />
    </WordGuard>
    <Submit>{l.send}</Submit>
  </form>;
}

/** The widget; `labels` come from the server, in the client's language. */
export function HelpWidget({ labels }: { labels: HelpLabels }) {
  const page = usePathname();
  const note = useSearchParams().get("help");
  return <aside data-testid="help-widget" aria-label={labels.title}
    className="mt-12 w-fit max-w-md">
    {note ? <p role="status" data-testid="help-note" className={
      "app-t-label mb-2 rounded-app-control bg-app-surface px-4 py-3 "
      + "shadow-app-float"}>
      {note === "failed" ? labels.failed : note === "card" ? labels.card
        : note === "assisted"
        ? `${labels.sent} ${labels.assisted}` : labels.sent}</p> : null}
    <details className="rounded-[1.375rem] bg-app-surface shadow-app-float">
      <summary className={"app-focus flex min-h-11 cursor-pointer "
        + "list-none items-center gap-2 rounded-full px-4 app-t-label "
        + "[&::-webkit-details-marker]:hidden"}>
        <CircleHelp size={18} aria-hidden strokeWidth={1.75} />
        {labels.open}</summary>
      <div className="grid w-80 max-w-full gap-5 p-4">
        <Ask kind="stuck" label={labels.stuck} l={labels} page={page} />
        <Ask kind="complaint" label={labels.complaint} l={labels}
          page={page} />
      </div>
    </details>
  </aside>;
}
