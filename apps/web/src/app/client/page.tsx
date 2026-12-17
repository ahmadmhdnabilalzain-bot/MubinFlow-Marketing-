import { getLocale, getTranslations } from "next-intl/server";
import { BarChart3, ListChecks, Receipt, Tags, Sparkles, ArrowRight,
} from "lucide-react";
import Link from "next/link";
import { Refusal } from "../../components/refusal";
import { Badge } from "../../components/ui/badge";
import { Backdrop } from "../../components/ui/art";
import { Spark } from "../../components/client/spark";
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
    <section className={"surface-deep grid gap-6 px-6 pt-8 sm:px-14 "
      + "sm:pt-14 md:grid-cols-[1.1fr_1fr] md:items-end"}>
      <Backdrop />
      <span aria-hidden className={"absolute inset-0 bg-gradient-to-t "
        + "from-deep via-deep/45 to-transparent"} />
      <div className="pb-2 md:pb-14">
        <p className={"flex items-center gap-1.5 text-sm font-medium "
          + "text-deep-glow"}>
          <Sparkles size={15} aria-hidden />{t("hello", { name: first })}</p>
        <h1 className="display mt-3 text-[4.5rem] leading-[.95] sm:text-8xl">
          {t("title")}</h1>
        <Link href="/client/waiting" data-testid="tile-waiting"
          className="mt-6 flex items-baseline gap-3">
          <span className="display figure text-8xl text-deep-glow">
            {n(waiting)}</span>
          <span className="text-lg text-deep-mute">{t("waiting")}</span>
        </Link>
        {waiting > 0 ? <Link href="/client/waiting" className={
          "press mt-6 flex min-h-14 items-center justify-center gap-2 "
          + "rounded-2xl bg-deep-glow px-6 text-base font-semibold "
          + "text-deep shadow-lg shadow-deep/40 sm:inline-flex"}>
          {t("reviewNow")}
          <ArrowRight size={18} aria-hidden className="rtl:rotate-180" />
        </Link> : <p className="mt-6 max-w-md text-deep-mute">
          {t("clear")}</p>}
        <Link href="/client/questions" data-testid="tile-questions"
          className={"mt-3 flex min-h-11 items-center gap-2 text-sm "
            + "text-deep-mute underline decoration-deep-glow "
            + "underline-offset-4"}>
          <span data-testid="questions-count" className="figure font-semibold
            text-deep-ink">{n(open)}</span>{t("questions")}</Link>
      </div>
      {/* The signature of the app: the client's next piece stands on a
          ledge of Mark light. */}
      <div className="relative mx-auto h-72 w-full max-w-sm sm:h-96">
        <span aria-hidden className="ledge" />
        {cover && next && next.type === "piece" ? <Link
          href="/client/waiting" aria-label={t("nextUp")}
          className={"group absolute inset-x-0 bottom-[3px] mx-auto "
            + "block w-52 sm:w-64"}>
          <figure className={
            "-rotate-2 overflow-hidden rounded-3xl bg-card text-ink "
            + "shadow-2xl shadow-deep transition duration-500 "
            + "group-hover:-rotate-1 group-hover:-translate-y-1"}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={pieceUrl(seat.client, cover)} alt=""
              className="aspect-[4/5] w-full object-cover" />
            <figcaption className="px-4 py-3 text-xs font-semibold">
              {t("nextUp")}</figcaption>
          </figure></Link> : null}
      </div>
    </section>
    {/* The ledger: the four doors as one dark strip of rows. */}
    <nav aria-label={t("title")} className="surface-deep p-2 sm:p-3">
      <ul className="divide-y divide-deep-ink/10">
        {[{ href: "/client/setup", Icon: ListChecks, title: t("setup"),
          end: <span dir="ltr" className="display figure text-3xl
            text-deep-glow">{n(done)}<span className="text-lg
            text-deep-mute"> / {n(6)}</span></span>,
          below: <span aria-hidden dir="ltr" className="flex gap-1">
            {Array.from({ length: 6 }, (_, i) => <span key={i}
              className={`h-2 w-8 rounded-full ${i < done
                ? "bg-deep-glow" : "bg-deep-ink/20"}`} />)}</span> },
        { href: "/client/figures", Icon: BarChart3, title: t("figures"),
          end: null,
          below: fig.ok ? <span className="flex flex-wrap items-center gap-2">
            {fig.value.targets.map((c) => <Spark key={`s${c.key}`}
              label={c.measure} values={c.series.map((d) => d.actual)} />)}
            {fig.value.targets.map((c) => {
              const m = marketingFigureOfMeasure(c.measure);
              return <Badge key={c.key} tone={TONE[c.standing]}>
                {m && f.has(`measure.${m}`) ? f(`measure.${m}`) : c.measure}
                {" · "}{f(`standing.${c.standing}`)}</Badge>;
            })}</span> : null },
        { href: "/client/plan", Icon: Tags, title: t("plan"), end: null,
          below: null },
        { href: "/client/orders", Icon: Receipt, title: t("orders"),
          end: null, below: null }].map((r) => <li key={r.href}>
          <Link href={r.href} data-testid={`tile-${r.href.split("/").pop()}`}
            className={"press flex min-h-16 items-center gap-4 rounded-2xl "
              + "px-3 py-3 hover:bg-deep-ink/5 sm:px-4"}>
            <span aria-hidden className={"grid size-11 shrink-0 "
              + "place-items-center rounded-2xl bg-deep-ink/10 "
              + "text-deep-glow"}><r.Icon size={20} strokeWidth={1.6} />
            </span>
            <span className="display flex-1 text-xl">{r.title}</span>
            {r.end}
            <ArrowRight aria-hidden size={18} className={"shrink-0 "
              + "text-deep-mute rtl:rotate-180"} />
          </Link>
          {r.below ? <div className="-mt-1 px-3 pb-3 ps-[4.75rem] sm:px-4
            sm:ps-[5rem]">{r.below}</div> : null}</li>)}
      </ul>
    </nav>
  </div>;
}
