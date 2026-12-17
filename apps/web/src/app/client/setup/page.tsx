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
import { ScreenHero } from "../../../components/ui/hero";
import { saveChoices } from "../actions";
import { setupOf } from "../../../server/data/mine-setup";
import { requireClientPerson } from "../../../server/seat";
import { cn } from "../../../lib/cn";
import { pageTitle } from "../../../lib/page-title";

const STEPS = ["business", "files", "platforms", "content", "budgets",
  "people"] as const;
type Step = (typeof STEPS)[number];
export const generateMetadata = pageTitle("clientSetup");

const WORDS = {
  en: { choices: "Your choices", save: "Save your choices",
    connect: "What we ask you to connect", expect: "What to expect" },
  ar: { choices: "اختياراتك", save: "حفظ الاختيارات",
    connect: "ما نطلب ربطه أو تسليمه", expect: "ما يمكن توقعه" },
} as const;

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
  return <div className="stagger">
    <ScreenHero art="orbit" title={t("title")}
      lead={t("lead", { done, all: STEPS.length })}>
      <p className="display figure text-6xl text-deep-glow" dir="ltr">
        {done}<span className="text-3xl text-deep-mute"> / {STEPS.length}
        </span></p></ScreenHero>
    <div role="progressbar" aria-valuemin={0} aria-valuemax={STEPS.length}
      aria-valuenow={done} aria-label={t("steps")} className={
        "mb-5 h-1.5 overflow-hidden rounded-full bg-line"}>
      <div className="bar-fill h-full rounded-full bg-accent"
        style={{ width: `${Math.round(100 * done / STEPS.length)}%` }} />
    </div>
    <ol className="grid grid-cols-6 gap-1.5" aria-label={t("steps")}>
      {STEPS.map((s, n) => <li key={s}>
        <Link href={`/client/setup?step=${s}`}
          aria-current={s === step ? "step" : undefined}
          className={cn("press flex min-h-14 flex-col items-center "
            + "justify-center gap-1 rounded-2xl px-1 py-2 text-[11px] "
            + "font-medium transition-colors sm:text-xs",
          s === step ? "bg-accent text-accent-ink "
            + "shadow-[inset_0_1px_0_var(--edge-top)]"
            : v.steps[s] ? "surface text-accent"
              : "surface text-ink-2")}>
          <span className="grid size-6 place-items-center rounded-full
            text-xs font-semibold">
            {v.steps[s] ? <Check size={15} aria-hidden /> : n + 1}</span>
          <span className="hidden max-w-full truncate sm:block">
            {t(`step.${s}`)}</span>
        </Link>
      </li>)}
    </ol>
    <Card className="mt-5">
      <h2 className="display text-2xl">{t(`step.${step}`)}</h2>
      <p className="mb-4 mt-1 text-sm text-ink-2">{t(`stepLead.${step}`)}</p>
      <Notice q={q} />
      {await body({ v })}
    </Card>
    <Card className="mt-5" data-testid="setup-choices">
      <h2 className="display text-xl">{w.choices}</h2>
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
      <h2 className="display text-xl">{w.connect}</h2>
      <ul className="mt-3 grid gap-1 text-sm">
        {MARKETING_SETUP_ITEMS.map((i) => <li key={i.line}
          data-line={i.line}>{i[lang]}</li>)}
      </ul>
    </Card>
    <Card className="mt-5" data-testid="setup-expectation">
      <h2 className="display text-xl">{w.expect}</h2>
      <p className="mt-2 text-sm text-ink-2">
        {MARKETING_EXPECTATION_TEXT[lang]}</p>
    </Card>
    <div className="mt-4 flex justify-between text-sm">
      {at > 0 ? <Link className="min-h-11 min-w-11 py-3 text-ink-2"
        href={`/client/setup?step=${STEPS[at - 1]}`}>
        {t("back")}</Link> : <span />}
      {next ? <Link className="min-h-11 py-3 font-medium text-accent"
        href={`/client/setup?step=${next}`}>{t("skip")}</Link>
        : <Link className="min-h-11 py-3 font-medium text-accent"
          href="/client">{t("finish")}</Link>}
    </div>
  </div>;
}
