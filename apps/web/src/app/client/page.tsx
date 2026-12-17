import { getLocale, getTranslations } from "next-intl/server";
import { BarChart3, ListChecks, Receipt, Tags, Sparkles, ArrowRight,
} from "lucide-react";
import Link from "next/link";
import { Refusal } from "../../components/refusal";
import { Badge } from "../../components/ui/badge";
import { Tile } from "../../components/client/tile";
import { Backdrop } from "../../components/ui/art";
import { Ring } from "../../components/client/ring";
import { pieceUrl } from "../../components/client/piece-frame";
import { marketingFigureOfMeasure } from "@payroll/engine/marketing";
import { asksOf } from "../../server/data/mine-ask";
import { figuresOf } from "../../server/data/mine-figures";
import { questionsOf } from "../../server/data/mine-questions";
import { setupOf } from "../../server/data/mine-setup";
import { requireClientPerson } from "../../server/seat";
import { count } from "../../lib/format";
import { isLocale } from "../../i18n/config";

const TONE = { ahead: "accent", "on-the-path": "accent", behind: "warn",
  "not-read": "neutral" } as const;

export default async function ClientHome() {
  const seat = await requireClientPerson();
  const t = await getTranslations("me.home");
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
  const next = asks.ok ? asks.value.find((a) => a.type === "piece") : undefined;
  const cover = next && next.type === "piece" ? next.post.media
    .find((m) => !/\.(mp4|webm)$/i.test(m)) : undefined;
  return <div className="stagger grid gap-4 sm:gap-5">
    <section className={"surface-deep grid items-center gap-8 p-6 "
      + "sm:p-14 md:grid-cols-[1.2fr_1fr]"}>
      <Backdrop />
      <div>
        <p className={"flex items-center gap-1.5 text-sm font-medium "
          + "text-deep-glow"}>
          <Sparkles size={15} aria-hidden />{t("hello", { name: first })}</p>
        <h1 className="display mt-3 text-[2.75rem] sm:text-7xl">
          {t("title")}</h1>
        <p className="mt-3 max-w-md text-deep-mute sm:text-xl">
          {waiting + open === 0 ? t("clear") : t("lead")}</p>
        <dl className="mt-7 flex flex-wrap gap-3">
          <Link href="/client/waiting" data-testid="tile-waiting" className={
            "press rounded-3xl bg-deep-ink/10 px-5 py-4 ring-1 "
            + "ring-deep-ink/15 hover:bg-deep-ink/15"}>
            <dd className="display text-5xl figure">{n(waiting)}</dd>
            <dt className="text-sm text-deep-mute">{t("waiting")}</dt></Link>
          <Link href="/client/questions" data-testid="tile-questions"
            className={"press rounded-3xl bg-deep-ink/10 px-5 py-4 ring-1 "
              + "ring-deep-ink/15 hover:bg-deep-ink/15"}>
            <dd data-testid="questions-count"
              className="display text-5xl figure">{n(open)}</dd>
            <dt className="text-sm text-deep-mute">{t("questions")}</dt></Link>
        </dl>
        {waiting > 0 ? <Link href="/client/waiting" className={
          "press mt-6 inline-flex min-h-11 items-center gap-2 rounded-2xl "
          + "bg-deep-glow px-5 text-sm font-semibold text-deep "
          + "shadow-lg shadow-deep/40"}>{t("reviewNow")}
        <ArrowRight size={16} aria-hidden className="rtl:rotate-180" />
        </Link> : null}
      </div>
      {cover && next && next.type === "piece" ? <Link
        href="/client/waiting" aria-label={t("nextUp")}
        className={"group relative mx-auto block w-full "
          + "max-w-[13rem] sm:max-w-[20rem]"}>
        <span aria-hidden className={
          "absolute inset-0 rotate-6 rounded-3xl bg-deep-ink/10 ring-1 "
          + "ring-deep-ink/15"} />
        <figure className={
          "relative -rotate-3 overflow-hidden rounded-3xl bg-card "
          + "text-ink shadow-2xl shadow-deep/40 transition duration-500 "
          + "group-hover:-rotate-1 group-hover:scale-[1.02]"}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={pieceUrl(seat.client, cover)} alt=""
            className="aspect-square w-full object-cover" />
          <figcaption className="px-4 py-3 text-xs font-semibold">
            {t("nextUp")}</figcaption>
        </figure></Link> : null}
    </section>
    <div className="grid gap-4 sm:gap-5 md:grid-cols-6">
      <Tile href="/client/setup" Icon={ListChecks} title={t("setup")}
        className="md:col-span-2" badge={<Ring value={done} max={6}>
          <span dir="ltr" className="figure">{n(done)}</span></Ring>}>
        <p className="mt-3 text-sm text-ink-2">{n(done)} {t("ofSix")}</p>
      </Tile>
      <Tile href="/client/figures" Icon={BarChart3} title={t("figures")}
        className="md:col-span-4">
        {fig.ok && fig.value.targets.length > 0
          ? <ul className="mt-4 grid gap-2.5 text-sm">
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
      <Tile href="/client/plan" Icon={Tags} title={t("plan")}
        className="md:col-span-3" />
      <Tile href="/client/orders" Icon={Receipt} title={t("orders")}
        className="md:col-span-3" />
    </div>
  </div>;
}
