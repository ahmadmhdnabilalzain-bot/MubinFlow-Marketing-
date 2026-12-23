// The two touches the client has on a thing that waits: approve with
// one touch, or say no with a comment the agency puts right.
import { getTranslations } from "next-intl/server";
import { Check, MessageSquareWarning } from "lucide-react";
import { approvePiece, declineSend, decideDocument, sayNo } from
  "../../app/client/actions";
import { Button } from "../ui/button";
import { Area } from "./form";
import { WordGuard }
  from "./word-guard";

type About = { type: "piece"; action: string } | { type: "document";
  artifact: string; version: number; period?: string | undefined };

export async function NoBox({ about, to }: { about: About; to: string }) {
  const t = await getTranslations("me.ask");
  return <details className="group mt-3">
    <summary className={
      "flex min-h-11 cursor-pointer items-center gap-2 rounded-xl "
      + "px-3 text-sm font-medium text-ink-2 hover:bg-wash"
    }><MessageSquareWarning size={16} aria-hidden />{t("no")}</summary>
    <form action={sayNo} className="mt-2 grid gap-2">
      <input type="hidden" name="type" value={about.type} />
      {about.type === "piece"
        ? <input type="hidden" name="action" value={about.action} />
        : <>
          <input type="hidden" name="artifact" value={about.artifact} />
          <input type="hidden" name="version" value={about.version} />
          <input type="hidden" name="period" value={about.period ?? ""} />
        </>}
      <input type="hidden" name="to" value={to} />
      <WordGuard kind="change">
        <Area name="comment" required
          aria-label={t("comment")} placeholder={t("commentHint")} />
      </WordGuard>
      <Button type="submit" variant="outline">{t("send")}</Button>
    </form>
  </details>;
}

export async function ApprovePiece({ action, hash, to }:
  { action: string; hash: string; to: string }) {
  const t = await getTranslations("me.ask");
  return <form action={approvePiece}>
    <input type="hidden" name="action" value={action} />
    <input type="hidden" name="hash" value={hash} />
    <input type="hidden" name="to" value={to} />
    <Button type="submit" className="w-full"><Check size={18}
      aria-hidden />{t("approve")}</Button>
  </form>;
}

export async function DeclineSend({ action, to }:
  { action: string; to: string }) {
  const t = await getTranslations("me.waiting");
  return <form action={declineSend} className="mt-2">
    <input type="hidden" name="action" value={action} />
    <input type="hidden" name="to" value={to} />
    <Button type="submit" variant="outline" className="w-full">
      {t("sendNo")}</Button>
  </form>;
}

export async function ApproveDoc({ d }: { d: { artifact: string;
  version: number; move: string; period?: string | undefined } }) {
  const t = await getTranslations("me.ask");
  return <form action={decideDocument}>
    <input type="hidden" name="artifact" value={d.artifact} />
    <input type="hidden" name="version" value={d.version} />
    <input type="hidden" name="move" value={d.move} />
    <input type="hidden" name="period" value={d.period ?? ""} />
    <Button type="submit" className="w-full"><Check size={18}
      aria-hidden />{d.move === "release" ? t("release")
        : t("approve")}</Button>
  </form>;
}
