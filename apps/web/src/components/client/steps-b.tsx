// Set-up steps four to six: the content, the two sums, the people.
import { getLocale, getTranslations } from "next-intl/server";
import {
  saveBudgets, saveContent, savePeople,
} from "../../app/client/actions";
import { appLine } from "../../lib/app-lines";
import type { SetupView } from "../../server/data/mine-types";
import { Button } from "../ui/button";
import { Field, Input, Tick } from "./form";

const KINDS = ["short-video", "carousel", "image", "customer-content",
  "text", "long-video", "infographic", "interactive", "testimonial",
  "article", "story", "shoppable"] as const;

export async function Content({ v }: { v: SetupView }) {
  const t = await getTranslations("me.setup");
  const experts = v.content.mode !== "boxes";
  return <form action={saveContent} className="grid gap-3">
    <Tick type="radio" name="mode" value="experts" checked={experts}
      label={t("experts")} note={t("expertsNote")} />
    <Tick type="radio" name="mode" value="boxes" checked={!experts}
      label={t("pick")} />
    <fieldset className="grid gap-2 ps-3">
      <legend className="sr-only">{t("pick")}</legend>
      {KINDS.map((k) => <Tick key={k} name="kind" value={k}
        label={t(`kind.${k}`)} checked={v.content.kinds.includes(k)} />)}
    </fieldset>
    <Button type="submit">{t("save")}</Button>
  </form>;
}

/** The period the sums are for: asked for until the client has one. */
async function Period({ v }: { v: SetupView }) {
  const lang = (await getLocale()) === "ar" ? "ar" : "en";
  const say = (k: string, vars = {}) => appLine("app-setup", k, lang, vars);
  if (v.fixed) {
    return <section data-testid="budget-period">
      <p className="text-sm" dir="auto">{say("period-fixed", v.fixed)}</p>
    </section>;
  }
  return <section data-testid="budget-period"
    className="grid gap-4 sm:grid-cols-2">
    <Field label={<span dir="auto">{say("start-label")}</span>}>
      <Input type="date" name="start" defaultValue={v.today} /></Field>
    <Field label={<span dir="auto">{say("days-label")}</span>}
      hint={<span dir="auto">{say("days-hint")}</span>}>
      <Input name="days" inputMode="numeric" defaultValue="30"
        pattern="\d{1,3}" /></Field>
  </section>;
}

export async function Budgets({ v }: { v: SetupView }) {
  const t = await getTranslations("me.setup");
  const shown = (s: string) => s === "0.00" ? "" : s;
  return <form action={saveBudgets} className="grid gap-4">
    <p className="text-sm text-ink-2">{t("budgetsLead")}</p>
    <Period v={v} />
    <Field label={t("contentSum")} hint={t("contentSumHint")}>
      <Input name="content" inputMode="decimal" placeholder="AED"
        defaultValue={shown(v.budgets.contentCreating)}
        pattern="\d{1,9}(\.\d{1,2})?" /></Field>
    <Field label={t("boostSum")} hint={t("boostSumHint")}>
      <Input name="boost" inputMode="decimal" placeholder="AED"
        defaultValue={shown(v.budgets.boostingAndOthers)}
        pattern="\d{1,9}(\.\d{1,2})?" /></Field>
    <p className="text-xs text-ink-2">{t("budgetsNote")}</p>
    <Button type="submit">{t("save")}</Button>
  </form>;
}

const SILENCE = ["12", "24", "48", "72", "never"] as const;

export async function People({ v }: { v: SetupView }) {
  const t = await getTranslations("me.setup");
  const now = v.silence === null ? "never" : String(v.silence);
  return <form action={savePeople} className="grid gap-4">
    <fieldset className="grid gap-2">
      <legend className="mb-1 text-sm font-medium">{t("repliesTitle")}
      </legend>
      <Tick type="radio" name="replies" value="client"
        checked={v.replies === "client"} label={t("repliesClient")} />
      <Tick type="radio" name="replies" value="agents"
        checked={v.replies === "agents"} label={t("repliesAgents")} />
      <p className="text-xs text-ink-2">{t("repliesNote")}</p>
    </fieldset>
    <fieldset className="grid gap-2">
      <legend className="mb-1 text-sm font-medium">{t("silenceTitle")}
      </legend>
      {SILENCE.map((h) => <Tick key={h} type="radio" name="silence"
        value={h} checked={now === h}
        label={h === "never" ? t("silenceNever")
          : t("silenceHours", { n: Number(h) })} />)}
      <p className="text-xs text-ink-2">{t("silenceNote")}</p>
    </fieldset>
    <Button type="submit">{t("save")}</Button>
  </form>;
}
