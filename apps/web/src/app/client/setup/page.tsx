import { getTranslations } from "next-intl/server";
import Link from "next/link";
import { Check } from "lucide-react";
import { Notice } from "../../../components/client/notice";
import {
  Business, Files, Platforms,
} from "../../../components/client/steps-a";
import {
  Budgets, Content, People,
} from "../../../components/client/steps-b";
import { Refusal } from "../../../components/refusal";
import { Card } from "../../../components/ui/card";
import { setupOf } from "../../../server/data/mine-setup";
import { requireClientPerson } from "../../../server/seat";
import { cn } from "../../../lib/cn";
import { pageTitle } from "../../../lib/page-title";

const STEPS = ["business", "files", "platforms", "content", "budgets",
  "people"] as const;
type Step = (typeof STEPS)[number];
export const generateMetadata = pageTitle("clientSetup");

export default async function Setup({ searchParams }: {
  searchParams: Promise<Record<string, string | undefined>> }) {
  const seat = await requireClientPerson();
  const q = await searchParams;
  const t = await getTranslations("me.setup");
  const r = await setupOf(seat, seat.client);
  if (!r.ok) return <Refusal code={r.code} message={r.message} />;
  const v = r.value;
  const first = STEPS.find((s) => !v.steps[s]) ?? "business";
  const step: Step = STEPS.find((s) => s === q.step) ?? first;
  const at = STEPS.indexOf(step);
  const next = STEPS[at + 1];
  const body = { business: Business, files: Files, platforms: Platforms,
    content: Content, budgets: Budgets, people: People }[step];
  const done = STEPS.filter((s) => v.steps[s]).length;
  return <div className="rise">
    <h1 className="text-2xl font-semibold tracking-tight">{t("title")}</h1>
    <p className="mt-1 text-ink-2">{t("lead", { done, all: STEPS.length })}
    </p>
    <ol className="mt-5 flex gap-1.5" aria-label={t("steps")}>
      {STEPS.map((s, n) => <li key={s} className="flex-1">
        <Link href={`/client/setup?step=${s}`}
          aria-current={s === step ? "step" : undefined}
          className={cn("flex min-h-11 flex-col items-center "
            + "justify-center rounded-xl border text-[11px] font-medium",
          s === step ? "border-accent bg-accent-wash text-accent"
            : "border-line text-ink-2")}>
          {v.steps[s] ? <Check size={14} aria-hidden /> : <span>{n + 1}
          </span>}
          <span className="hidden sm:block">{t(`step.${s}`)}</span>
        </Link>
      </li>)}
    </ol>
    <Card className="mt-5">
      <h2 className="text-lg font-semibold">{t(`step.${step}`)}</h2>
      <p className="mb-4 mt-1 text-sm text-ink-2">{t(`stepLead.${step}`)}</p>
      <Notice q={q} />
      {await body({ v })}
    </Card>
    <div className="mt-4 flex justify-between text-sm">
      {at > 0 ? <Link className="min-h-11 py-3 text-ink-2"
        href={`/client/setup?step=${STEPS[at - 1]}`}>
        {t("back")}</Link> : <span />}
      {next ? <Link className="min-h-11 py-3 font-medium text-accent"
        href={`/client/setup?step=${next}`}>{t("skip")}</Link>
        : <Link className="min-h-11 py-3 font-medium text-accent"
          href="/client">{t("finish")}</Link>}
    </div>
  </div>;
}
