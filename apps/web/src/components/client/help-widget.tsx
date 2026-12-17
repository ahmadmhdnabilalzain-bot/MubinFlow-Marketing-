"use client";
// The help widget on every client page (LEDGER 4np): "I'm stuck" and
// "Raise a complaint". Each is a small form that opens a ticket on
// the job with this page, the step and the client's own words (the
// server names the step). No script is needed to send it. It lives in
// the header, so it never sits over the bottom bar or over content;
// on a phone its panel opens as a sheet under the header.
import { LifeBuoy } from "lucide-react";
import { usePathname, useSearchParams } from "next/navigation";
import { sendHelp } from "../../app/client/actions";
import { Area } from "./form";

export type HelpLabels = { open: string; title: string; stuck: string;
  complaint: string; words: string; send: string; sent: string;
  assisted: string; failed: string; lang: "en" | "ar" };

function Ask({ kind, label, l, page }: { kind: "stuck" | "complaint";
  label: string; l: HelpLabels; page: string }) {
  return <form action={sendHelp} data-testid={`help-${kind}`}
    className="grid gap-2">
    <input type="hidden" name="kind" value={kind} />
    <input type="hidden" name="page" value={page} />
    <input type="hidden" name="lang" value={l.lang} />
    <span className="text-sm font-semibold">{label}</span>
    <Area name="words" required maxLength={2000} dir="auto"
      aria-label={l.words} placeholder={l.words} />
    <button className={"press min-h-11 rounded-2xl bg-accent px-4 "
      + "text-sm font-semibold text-accent-ink "
      + "hover:-translate-y-0.5 hover:shadow-lg"}>{l.send}</button>
  </form>;
}

/** The widget; `labels` come from the server, in the client's language. */
export function HelpWidget({ labels }: { labels: HelpLabels }) {
  const page = usePathname();
  const note = useSearchParams().get("help");
  return <aside data-testid="help-widget" aria-label={labels.title}
    className="sm:relative">
    {note ? <p role="status" data-testid="help-note" className={
      "surface-float fixed inset-x-3 top-[4.5rem] z-40 px-4 py-3 "
      + "text-sm sm:start-auto sm:end-6 sm:w-96"}>
      {note === "failed" ? labels.failed : note === "assisted"
        ? `${labels.sent} ${labels.assisted}` : labels.sent}</p> : null}
    <details className="group">
      <summary aria-label={labels.open} className={
        "flex min-h-11 min-w-11 cursor-pointer items-center "
        + "justify-center gap-2 rounded-xl px-2.5 "
        + "text-sm text-ink-2 hover:bg-sunk "
        + "group-open:bg-accent-wash group-open:text-accent"}>
        <LifeBuoy size={18} aria-hidden />
        <span className="hidden sm:inline">{labels.open}</span>
      </summary>
      <div className={
        "[details:not([open])_&]:hidden surface-float fixed inset-x-3 "
        + "top-[4.5rem] z-40 grid max-h-[75dvh] "
        + "gap-5 overflow-y-auto p-5 sm:absolute sm:inset-x-auto "
        + "sm:end-0 sm:top-12 sm:w-96"}>
        <p className="display text-xl">{labels.title}</p>
        <Ask kind="stuck" label={labels.stuck} l={labels} page={page} />
        <Ask kind="complaint" label={labels.complaint} l={labels}
          page={page} />
      </div>
    </details>
  </aside>;
}
