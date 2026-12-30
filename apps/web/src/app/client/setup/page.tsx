import { getLocale, getTranslations } from "next-intl/server";
import {
  MARKETING_CONSIDER_ARABIC, MARKETING_SETUP_ITEMS,
  MARKETING_SETUP_SETTINGS,
} from "@payroll/contract";
import { MARKETING_EXPECTATION_TEXT } from "@payroll/engine/marketing";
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
import { Tick } from "../../../components/client/form";
import { Button } from "../../../components/ui/button";
import { Card } from "../../../components/ui/card";
import { saveChoices } from "../actions";
import { setupOf } from "../../../server/data/mine-setup";
import { afterPayment } from "../../../server/paid-connect";
import { requireClientPerson } from "../../../server/seat";
import { cn } from "../../../lib/cn";
import { pageTitle } from "../../../lib/page-title";
import { appArabic } from "../../../lib/app-lines";

const STEPS = ["business", "files", "platforms", "content", "budgets",
  "people"] as const;
type Step = (typeof STEPS)[number];
export const generateMetadata = pageTitle("clientSetup");

const EN = {
  choices: "Your choices", save: "Save your choices",
  connect: "What we ask you to connect", expect: "What to expect",
} as const;
const WORDS = { en: EN, ar: appArabic("app-setup", EN) } as const;

export default async function Setup({ searchParams }: {
  searchParams: Promise<Record<string, string | undefined>> }) {
  const seat = await requireClientPerson();
  const q = await searchParams;
  const t = await getTranslations("me.setup");
  const lang = (await getLocale()) === "ar" ? "ar" : "en";
  const w = WORDS[lang];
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
    <h1 className="text-3xl font-semibold tracking-tight">{t("title")}</h1>
    <p className="mt-1 text-ink-2">{t("lead", { done, all: STEPS.length })}
    </p>
    <div role="progressbar" aria-valuemin={0} aria-valuemax={STEPS.length}
      aria-valuenow={done} aria-label={t("steps")} className={
        "mt-4 h-1.5 overflow-hidden rounded-full bg-wash"}>
      <div className={"h-full w-full rounded-full bg-accent "
        + "transition-transform ltr:origin-left rtl:origin-right"}
        style={{ transform: `scaleX(${done / STEPS.length})` }} />
    </div>
    <ol className="mt-4 flex gap-1.5" aria-label={t("steps")}>
      {STEPS.map((s, n) => <li key={s} className="flex-1">
        <Link href={`/client/setup?step=${s}`}
          aria-current={s === step ? "step" : undefined}
          className={cn("flex min-h-11 flex-col items-center "
            + "justify-center rounded-xl border text-xs font-medium",
          s === step ? "border-accent bg-accent-wash text-accent"
            : v.steps[s] ? "border-accent/25 bg-card text-accent"
              : "border-line bg-card text-ink-2")}>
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
      {q.w === "pay" ? <p role="status" className="mb-3 text-sm">
        {afterPayment(lang)}</p> : null}
      {await body({ v })}
    </Card>
    <Card className="mt-5" data-testid="setup-choices">
      <h2 className="text-lg font-semibold">{w.choices}</h2>
      <form action={saveChoices} className="mt-3 grid gap-4">
        {MARKETING_SETUP_SETTINGS.map((x) => <fieldset key={x.id}
          className="grid gap-2" data-testid={`setting-${x.id}`}>
          <legend className="mb-1 text-sm font-medium">{x.legend[lang]}
          </legend>
          {x.choices.map((c) => <Tick key={c.value} type="radio"
            name={x.id} value={c.value} label={c[lang]}
            checked={v.choices[x.id] === c.value} />)}
        </fieldset>)}
        <Tick name={MARKETING_CONSIDER_ARABIC.id} value="yes"
          label={MARKETING_CONSIDER_ARABIC[lang]}
          checked={v.choices.considerArabic} />
        <Button type="submit">{w.save}</Button>
      </form>
    </Card>
    <Card className="mt-5" data-testid="setup-items">
      <h2 className="text-lg font-semibold">{w.connect}</h2>
      <ul className="mt-3 grid gap-1 text-sm">
        {MARKETING_SETUP_ITEMS.map((i) => <li key={i.line}
          data-line={i.line}>{i[lang]}</li>)}
      </ul>
    </Card>
    <Card className="mt-5" data-testid="setup-expectation">
      <h2 className="text-lg font-semibold">{w.expect}</h2>
      <p className="mt-2 text-sm text-ink-2">
        {MARKETING_EXPECTATION_TEXT[lang]}</p>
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
