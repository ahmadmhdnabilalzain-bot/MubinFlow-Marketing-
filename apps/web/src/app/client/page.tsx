import { getLocale, getTranslations } from "next-intl/server";
import { Sparkles, ArrowRight } from "lucide-react";
import Link from "next/link";
import { Refusal } from "../../components/refusal";
import { Backdrop } from "../../components/ui/art";
import { Doors, FigureLines, type Reading,
} from "../../components/client/home-bands";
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
  const rows: Reading[] = fig.ok ? fig.value.targets.map((c) => {
    const m = marketingFigureOfMeasure(c.measure);
    const name = m && f.has(`measure.${m}`) ? f(`measure.${m}`) : c.measure;
    return { key: c.key, name, standing: f(`standing.${c.standing}`),
      tone: TONE[c.standing], values: c.series.map((d) => d.actual) };
  }) : [];
  const pips = <span aria-hidden dir="ltr" className="flex gap-1.5">
    {Array.from({ length: 6 }, (_, i) => <span key={i}
      className={`h-2 w-10 rounded-full ${i < done
        ? "bg-ink" : "bg-ink/20"}`} />)}</span>;
  const doors = [{ href: "/client/setup", title: t("setup"),
    end: <span dir="ltr" className="display figure text-4xl">{n(done)}
      <span className="text-xl text-ink-3"> / {n(6)}</span></span>,
    below: pips },
  { href: "/client/plan", title: t("plan") },
  { href: "/client/orders", title: t("orders") }];
  return <div className="stagger grid gap-8 sm:gap-10">
    <section className={"surface-deep flex min-h-[34rem] flex-col "
      + "justify-end px-6 pb-9 pt-10 sm:min-h-[40rem] sm:px-14 sm:pb-16"}>
      <Backdrop />
      <span aria-hidden className={"absolute inset-0 bg-gradient-to-t "
        + "from-deep via-deep/50 to-transparent"} />
      <p className="flex items-center gap-1.5 text-sm font-medium
        text-deep-glow"><Sparkles size={15} aria-hidden />
        {t("hello", { name: first })}</p>
      <h1 className="display mt-3 text-[5.5rem] leading-[.9] sm:text-[9rem]">
        {t("title")}</h1>
      <Link href="/client/waiting" data-testid="tile-waiting"
        className="mt-6 flex items-end gap-4">
        <span className="display figure text-[9rem] leading-[.8]
          text-deep-glow sm:text-[12rem]">{n(waiting)}</span>
        <span className="pb-1 text-lg text-deep-mute">{t("waiting")}</span>
      </Link>
      {waiting > 0 ? <Link href="/client/waiting" className={
        "press mt-8 flex min-h-14 items-center justify-center gap-2 "
        + "rounded-2xl bg-deep-glow px-6 text-base font-semibold "
        + "text-deep shadow-lg shadow-deep/40 sm:inline-flex sm:self-start"}>
        {t("reviewNow")}
        <ArrowRight size={18} aria-hidden className="rtl:rotate-180" />
      </Link> : <p className="mt-6 max-w-md text-deep-mute">
        {t("clear")}</p>}
      <Link href="/client/questions" data-testid="tile-questions"
        className={"mt-3 flex min-h-11 items-center gap-2 text-sm "
          + "text-deep-mute underline decoration-deep-glow "
          + "underline-offset-4"}>
        <span data-testid="questions-count" className="figure
          font-semibold text-deep-ink">{n(open)}</span>{t("questions")}
      </Link>
      <span aria-hidden className="ledge" />
    </section>
    {cover && next && next.type === "piece" ? <section
      className="grid gap-5 md:grid-cols-2 md:items-center">
      <h2 className="display text-5xl sm:text-6xl">{t("nextUp")}</h2>
      <Link href="/client/waiting" aria-label={t("nextUp")}
        className="group block">
        <figure className={"overflow-hidden rounded-[2rem] bg-card "
          + "shadow-[var(--shadow-float)] transition duration-500 "
          + "group-hover:-translate-y-1"}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={pieceUrl(seat.client, cover)} alt=""
            className="aspect-[4/5] w-full object-cover" />
        </figure></Link>
    </section> : null}
    {rows.length > 0 ? <FigureLines rows={rows} title={t("figures")}
      href="/client/figures" /> : <Doors label={t("title")} doors={[{
      href: "/client/figures", title: t("figures") }]} />}
    <Doors label={t("title")} doors={doors} />
  </div>;
}
