// Why publishing waits, and the owner's confirmation that the host's own
// backup is made. Words: the `host-backup` group of the client store
// (held in English until its Arabic passes the gate, LEDGER 4wa).
import { marketingClientLine } from "@payroll/contract";
import { getLocale } from "next-intl/server";
import { confirmBackupAct } from
  "../../app/client/job/[job]/backup-actions";
import type { BackupCard } from "../../server/data/mine-backup";
import { Badge, Card, CardHeader } from "../app";
import { Submit } from "./submit";

const REFUSED: Record<string, string> = { untick: "untick",
  unknown: "unknown", changed: "changed", failed: "failed",
  "nothing-waiting": "failed" };

export async function HostBackup({ card, job, outcome }: {
  card: BackupCard; job: string; outcome?: string | undefined }) {
  const lang = (await getLocale()) === "ar" ? "ar" : "en";
  const say = (k: string) =>
    marketingClientLine(`host-backup.${k}`)[lang];
  const why = outcome && Object.hasOwn(REFUSED, outcome)
    ? REFUSED[outcome] : undefined;
  return <Card data-testid="host-backup" id="host-backup">
    <div dir="auto"><CardHeader level={2}
      title={say(card.confirmed ? "titleDone" : "title")}
      action={card.confirmed ? undefined : <Badge tone="warn">!</Badge>} />
    </div>
    {why ? <p role="alert" dir="auto"
      className="app-t-small mb-3 text-app-bad">{say(why)}</p> : null}
    {card.confirmed ? <p dir="auto" data-testid="backup-confirmed"
      className={"app-t-body break-words rounded-app-control "
        + "bg-app-ok-wash px-4 py-3 text-app-ok"}>{say("confirmed")}</p> : <>
      <p dir="auto" className="app-t-body">{say("lead")}</p>
      {card.files ? <>
        <h3 className="app-t-label mt-3" dir="auto">{say("files")}</h3>
        <ul dir="ltr" className="app-t-small mt-1">{card.files.map((f) =>
          <li key={f} className="break-all">{f}</li>)}</ul></>
        : <p dir="auto" className="app-t-small mt-3">{say("unknown")}</p>}
      {card.files && card.canConfirm ? <form action={confirmBackupAct}
        className="mt-4 grid gap-3">
        <input type="hidden" name="job" value={job} />
        <input type="hidden" name="seen" value={card.seen} />
        <label className="app-t-body flex min-h-11 items-start gap-3">
          <input type="checkbox" name="made" required
            className="app-focus mt-1 size-5 shrink-0" />
          <span dir="auto">{say("tick")}</span></label>
        <Submit className="w-full sm:w-auto sm:justify-self-start">
          {say("confirm")}</Submit></form> : null}
      {!card.canConfirm ? <p dir="auto" className="app-t-small mt-3">
        {say("ownerOnly")}</p> : null}
    </>}
  </Card>;
}
