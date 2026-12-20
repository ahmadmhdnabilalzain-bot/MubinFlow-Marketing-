import { getLocale, getTranslations } from "next-intl/server";
import { BarChart3, Bell, CircleHelp, ListChecks, Receipt, Tags,
  Sparkles } from "lucide-react";
import { Refusal } from "../../components/refusal";
import { Badge } from "../../components/ui/badge";
import { Tile } from "../../components/client/tile";
import { marketingFigureOfMeasure } from "@payroll/engine/marketing";
import { asksOf } from "../../server/data/mine-ask";
import { figuresOf } from "../../server/data/mine-figures";
import { questionsOf } from "../../server/data/mine-questions";
import { setupOf } from "../../server/data/mine-setup";
import { requireClientPerson } from "../../server/seat";
import { paymentsOn } from "../../server/flags";
import { count } from "../../lib/format";
import { isLocale } from "../../i18n/config";

const TONE = { ahead: "accent", "on-the-path": "accent", behind: "warn",
  "not-read": "neutral" } as const;

export default async function ClientHome() {
  const seat = await requireClientPerson();
  const t = await getTranslations("me.home");
  const pay = paymentsOn();
  const f = await getTranslations("me.figures");
  const raw = await getLocale();
  const locale = isLocale(raw) ? raw : "en";
  const [setup, asks, fig, qs] = await Promise.all([
    setupOf(seat, seat.client), asksOf(seat, seat.client),
    figuresOf(seat, seat.client, 30), questionsOf(seat, seat.client)]);
  if (!setup.ok) return <Refusal code={setup.code} message={setup.message} />;
  const done = Object.values(setup.value.steps).filter(Boolean).length;
  const waiting = asks.ok ? asks.value.length : 0;
  const open = qs.ok && qs.value ? qs.value.unanswered : 0;
  const n = (x: number) => count(locale, x);
  const first = seat.signer.name.split(" ")[0] ?? seat.signer.name;
  return <div className="rise">
    <p className="flex items-center gap-1.5 text-sm font-medium text-accent">
      <Sparkles size={15} aria-hidden />{t("hello", { name: first })}</p>
    <h1 className="mt-1 text-3xl font-semibold tracking-tight">
      {t("title")}</h1>
    <p className="mt-1 text-ink-2">{waiting + open === 0
      ? t("clear") : t("lead")}</p>
    <div className="mt-6 grid items-start gap-3 md:grid-cols-2">
      <Tile href="/client/waiting" Icon={Bell} title={t("waiting")}
        tone={waiting > 0 ? "alert" : "quiet"}
        badge={<Badge tone={waiting > 0 ? "warn" : "neutral"}
          className="figure">{n(waiting)}</Badge>} />
      <Tile href="/client/questions" Icon={CircleHelp}
        title={t("questions")} tone={open > 0 ? "alert" : "quiet"}
        badge={<Badge tone={open > 0 ? "warn" : "neutral"}
          data-testid="questions-count" className="figure">{n(open)}</Badge>}
      />
      <Tile href="/client/setup" Icon={ListChecks} title={t("setup")}
        badge={<Badge tone={done === 6 ? "accent" : "warn"}
          className="figure" dir="ltr">{n(done)} / {n(6)}</Badge>} />
      <Tile href="/client/figures" Icon={BarChart3} title={t("figures")}>
        {fig.ok && fig.value.targets.length > 0
          ? <ul className="mt-3 grid gap-2 border-t border-line pt-3 text-sm">
            {fig.value.targets.map((c) => {
              const m = marketingFigureOfMeasure(c.measure);
              return <li key={c.key}
                className="flex items-center justify-between gap-2">
                <span className="text-ink-2">{m && f.has(`measure.${m}`)
                  ? f(`measure.${m}`) : c.measure}</span>
                <Badge tone={TONE[c.standing]}>
                  {f(`standing.${c.standing}`)}</Badge></li>;
            })}</ul> : null}
      </Tile>
      <Tile href="/client/plan" Icon={Tags}
        title={t(pay ? "plan" : "planFree")} />
      <Tile href="/client/orders" Icon={Receipt}
        title={t(pay ? "orders" : "ordersFree")} />
    </div>
  </div>;
}
