import { getTranslations } from "next-intl/server";
import { Circle, CircleCheck, LoaderCircle } from "lucide-react";
import { Button } from "../ui/button";
import { Card } from "../ui/card";
import { catalogue } from "../../server/data/common";
import type { AskLabel } from "../../lib/ask-label";
import { startPayment } from "../../app/checkout/[client]/actions";

type Stage = "waiting" | "in-progress" | "done";
export type ProgressView = {
  brief: Stage; recommendation: Stage; done: number; of: number;
  assessments: { discipline: string; state: Stage }[];
};

/** The study fee's order: pay it, or see that it is paid. */
export async function StudyFee({ client, order, fee }: {
  client: string; fee: string;
  order: { id: string; state: string }; }) {
  const t = await getTranslations("signup.checkout.study");
  return <Card data-testid="study-fee-card">
    <h2 className="text-lg font-semibold">{t("title")}</h2>
    {order.state === "paid"
      ? <p className="mt-2" role="status">{t("paid")}</p>
      : <>
        <p className="mt-2 text-sm">{t("fee", { fee })}</p>
        <p className="text-sm text-ink-2">{t("credit")}</p>
        <form action={startPayment} className="mt-3">
          <input type="hidden" name="client" value={client} />
          <input type="hidden" name="order" value={order.id} />
          <Button type="submit">{(await getTranslations(
            "signup.checkout"))("pay")}</Button>
        </form></>}
  </Card>;
}

function StageIcon({ s }: { s: Stage }) {
  const c = "shrink-0";
  return s === "done" ? <CircleCheck size={18} aria-hidden
    className={`${c} text-accent`} />
    : s === "in-progress" ? <LoaderCircle size={18} aria-hidden
      className={`${c} text-warn`} />
      : <Circle size={18} aria-hidden className={`${c} text-[var(--ink-4)]`} />;
}

/** The brief, the seven assessments and the recommendation, each as
 * waiting, in progress or done. */
export async function Progress({ p }: { p: ProgressView }) {
  const t = await getTranslations("signup.checkout.progress");
  const rows = [{ k: "brief", name: t("brief"), s: p.brief },
    ...p.assessments.map((a) => ({ k: a.discipline,
      name: t(`discipline.${a.discipline}` as never), s: a.state })),
    { k: "recommendation", name: t("recommendation"),
      s: p.recommendation }];
  const pctDone = Math.round(100 * p.done / Math.max(p.of, 1));
  return <Card data-testid="progress">
    <h2 className="text-lg font-semibold">{t("title")}</h2>
    <p className="text-sm text-ink-2" data-testid="progress-count">
      {t("of", { done: p.done, all: p.of })}</p>
    <div role="progressbar" aria-valuemin={0} aria-valuemax={p.of}
      aria-valuenow={p.done} aria-label={t("title")} className={
        "mt-3 h-2 overflow-hidden rounded-full bg-wash"}>
      <div className={"h-full w-full rounded-full bg-accent "
        + "transition-transform ltr:origin-left rtl:origin-right"}
        style={{ transform: `scaleX(${pctDone / 100})` }} /></div>
    <ul className="mt-3 text-sm">{rows.map((r) =>
      <li key={r.k} className={"flex items-center justify-between gap-3 "
        + "border-t border-line py-2"}>
        <span className="flex items-center gap-2">
          <StageIcon s={r.s} />{r.name}</span>
        <span className={r.s === "done" ? "text-accent" : "text-ink-3"}>
          {t(`state.${r.s}`)}</span></li>)}</ul>
  </Card>;
}

/** What waits for the client: the questions the study has raised,
 * each named in plain words (never a queue id or an agent's note). */
export async function Questions({ rows }: { rows: AskLabel[] }) {
  const t = await getTranslations("signup.checkout.questions");
  const label = (r: AskLabel) => r.kind === "document"
    ? t("document", { name: catalogue(r.artifact).name, n: r.version })
    : t(r.kind);
  return <Card data-testid="questions">
    <h2 className="text-lg font-semibold">{t("title")}</h2>
    {rows.length === 0 ? <p className="mt-2 text-sm">{t("none")}</p>
      : <ul className="mt-2 text-sm">{rows.map((r, i) =>
        <li key={i} className="border-t border-line py-1.5">
          <p className="font-medium">{label(r)}</p></li>)}</ul>}
  </Card>;
}
