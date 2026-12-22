// The client's three touches on a piece (LEDGER 4ez, step 12): approve
// it, ask for a minor change (a box and quick choices), or ask for a
// full rework. Each says how many are left. Unpaid: only a notice.
import { getTranslations } from "next-intl/server";
import { LockKeyhole, RefreshCw, Wrench } from "lucide-react";
import { askRevision } from "../../app/client/actions";
import type { RevisionView } from "../../server/data/revisions";
import { Button } from "../ui/button";
import { Area } from "./form";
import { WordGuard }
  from "./word-guard";

const QUICK = ["femaleVoice", "maleVoice", "music", "colour", "words",
  "cut"] as const;

export async function Unpaid({ period }: { period: string }) {
  const t = await getTranslations("me.revise");
  return <p className={
    "mt-3 flex items-start gap-2 rounded-xl bg-wash p-4 text-sm"
  }><LockKeyhole size={16} aria-hidden className="mt-0.5" />
    {t("unpaid", { period })}</p>;
}

export async function Revise({ view, post, action, to }: {
  view: RevisionView; post: string; action: string; to: string }) {
  const t = await getTranslations("me.revise");
  const left = view.left;
  if (!left) return null;
  const hidden = <>
    <input type="hidden" name="post" value={post} />
    <input type="hidden" name="action" value={action} />
    <input type="hidden" name="period" value={view.period} />
    <input type="hidden" name="to" value={to} />
  </>;
  return <div className="mt-4 grid gap-3">
    <details className="group" open={left.minor > 0}>
      <summary className={"flex min-h-11 cursor-pointer items-center "
        + "gap-2 rounded-xl px-3 text-sm font-medium text-ink-2 "
        + "hover:bg-wash"}><Wrench size={16} aria-hidden />
        {t("minor")} <span data-testid="minor-left"
          className="ms-auto text-xs">{t("left", { n: left.minor })}
        </span></summary>
      {left.minor > 0 ? <form action={askRevision} className="grid gap-2">
        {hidden}<input type="hidden" name="kind" value="minor" />
        <fieldset className="flex flex-wrap gap-2">
          <legend className="sr-only">{t("quick")}</legend>
          {QUICK.map((q) => <label key={q} className={"inline-flex "
            + "min-h-11 items-center gap-2 rounded-xl border "
            + "border-line px-3 text-sm"}>
            <input type="radio" name="quick" value={q} />{t(`q.${q}`)}
          </label>)}
        </fieldset>
        <WordGuard kind="change">
          <Area name="comment" aria-label={t("box")}
            placeholder={t("boxHint")} />
        </WordGuard>
        <Button type="submit" variant="outline">{t("sendMinor")}</Button>
      </form> : <p className="px-3 text-sm text-ink-2">{t("minorUsed")}
      </p>}
    </details>
    <details className="group">
      <summary className={"flex min-h-11 cursor-pointer items-center "
        + "gap-2 rounded-xl px-3 text-sm font-medium text-ink-2 "
        + "hover:bg-wash"}><RefreshCw size={16} aria-hidden />
        {t("full")} <span data-testid="full-left"
          className="ms-auto text-xs">{t("fullLeft", { n: left.full,
            of: left.pieces })}</span></summary>
      {left.full > 0 ? <form action={askRevision} className="grid gap-2">
        {hidden}<input type="hidden" name="kind" value="full" />
        <WordGuard kind="change">
          <Area name="comment" required
            aria-label={t("fullBox")} placeholder={t("fullHint")} />
        </WordGuard>
        <Button type="submit" variant="outline">{t("sendFull")}</Button>
      </form> : <p className="px-3 text-sm text-ink-2">{t("fullUsed")}</p>}
    </details>
  </div>;
}
