"use client";
// The help widget on every client page (LEDGER 4np): "I'm stuck" and
// "Raise a complaint". Each is a small form that opens a ticket on
// the job with this page, the step and the client's own words (the
// server names the step). No script is needed to send it.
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
    <span className="text-sm font-medium">{label}</span>
    <Area name="words" required maxLength={2000} dir="auto"
      aria-label={l.words} placeholder={l.words} />
    <button className={"min-h-11 rounded-xl bg-accent px-4 "
      + "text-accent-ink"}>{l.send}</button>
  </form>;
}

/** The widget; `labels` come from the server, in the client's language. */
export function HelpWidget({ labels }: { labels: HelpLabels }) {
  const page = usePathname();
  const note = useSearchParams().get("help");
  return <aside data-testid="help-widget" aria-label={labels.title}
    className="fixed bottom-20 end-4 z-20 md:bottom-4 max-w-[calc(100vw-2rem)]">
    {note ? <p role="status" data-testid="help-note" className={
      "mb-2 rounded-xl bg-wash px-4 py-3 text-sm"}>
      {note === "failed" ? labels.failed : note === "assisted"
        ? `${labels.sent} ${labels.assisted}` : labels.sent}</p> : null}
    <details className="rounded-2xl border border-line bg-card p-2 shadow">
      <summary className={"flex min-h-11 cursor-pointer items-center "
        + "px-2 text-sm font-medium"}>{labels.open}</summary>
      <div className="grid w-80 max-w-full gap-4 p-2">
        <Ask kind="stuck" label={labels.stuck} l={labels} page={page} />
        <Ask kind="complaint" label={labels.complaint} l={labels}
          page={page} />
      </div>
    </details>
  </aside>;
}
