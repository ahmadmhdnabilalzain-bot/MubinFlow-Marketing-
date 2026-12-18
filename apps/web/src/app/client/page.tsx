import { getLocale, getTranslations } from "next-intl/server";
import { Refusal } from "../../components/refusal";
import { Cover, Ledger, Piece, type Reading,
} from "../../components/client/home-screens-a";
import { Dial, Frame, Index, Poster,
} from "../../components/client/home-screens-b";
import { pieceUrl } from "../../components/client/piece-frame";
import { marketingFigureOfMeasure } from "@payroll/engine/marketing";
import { asksOf } from "../../server/data/mine-ask";
import { figuresOf } from "../../server/data/mine-figures";
import { questionsOf } from "../../server/data/mine-questions";
import { setupOf } from "../../server/data/mine-setup";
import { requireClientPerson } from "../../server/seat";
import { count, dateTime } from "../../lib/format";
import { isLocale } from "../../i18n/config";

const TONE = { ahead: "accent", "on-the-path": "accent", behind: "warn",
  "not-read": "neutral" } as const;
const STEPS = ["business", "files", "platforms", "content", "budgets",
  "people"] as const;

/** The home: six full screens down the page, each with its own
 * picture and layout (round 7), the same six places as before. */
export default async function ClientHome() {
  const seat = await requireClientPerson();
  const t = await getTranslations("me.home");
  const f = await getTranslations("me.figures");
  const st = await getTranslations("me.setup.step");
  const pc = await getTranslations("me.piece");
  const raw = await getLocale();
  const locale = isLocale(raw) ? raw : "en";
  const [setup, asks, fig, qs] = await Promise.all([
    setupOf(seat, seat.client), asksOf(seat, seat.client),
    figuresOf(seat, seat.client, 30), questionsOf(seat, seat.client)]);
  if (!setup.ok) return <Refusal code={setup.code} message={setup.message} />;
  const n = (x: number) => count(locale, x);
  const steps = STEPS.map((key) => ({ key, name: st(key),
    done: setup.value.steps[key] }));
  const open = qs.ok && qs.value ? qs.value.unanswered : 0;
  const done = steps.filter((s) => s.done).length;
  const waiting = asks.ok ? asks.value.length : 0;
  const next = asks.ok ? asks.value.find((a) => a.type === "piece") : undefined;
  const cover = next && next.type === "piece" ? next.post.media
    .find((m) => !/\.(mp4|webm)$/i.test(m)) : undefined;
  const rows: Reading[] = fig.ok ? fig.value.targets.map((c) => {
    const m = marketingFigureOfMeasure(c.measure);
    const name = m && f.has(`measure.${m}`) ? f(`measure.${m}`) : c.measure;
    const last = c.series.map((d) => d.actual).filter((v) => v !== null).at(-1);
    return { key: c.key, name, standing: f(`standing.${c.standing}`),
      tone: TONE[c.standing], values: c.series.map((d) => d.actual),
      latest: last === undefined ? "–" : n(last),
      path: c.pathLow === null || c.pathHigh === null ? ""
        : t("path", { low: n(c.pathLow), high: n(c.pathHigh) }) };
  }) : [];
  return <div className="stagger grid gap-5 sm:gap-8">
    <Cover hello={t("hello", { name: seat.signer.name.split(" ")[0]
      ?? seat.signer.name })} title={t("title")} waiting={n(waiting)}
    label={t("waiting")} reviewNow={t("reviewNow")} clear={t("clear")}
    questions={t("questions")} count={waiting}
    open={n(open)} />
    {cover ? <Piece src={pieceUrl(seat.client, cover)} title={t("nextUp")}
      lead={t("pieceLead")} action={t("reviewNow")}
      platform={next && next.type === "piece"
        ? pc(`platform.${next.post.platform}` as never) : ""}
      due={next && next.type === "piece"
        ? dateTime(locale, next.post.dueAt) : ""}
      words={next && next.type === "piece" ? next.post.words : ""} /> : null}
    <Ledger rows={rows} title={t("figures")} lead={t("figuresLead")}
      latest={t("latest")} href="/client/figures" />
    <Frame title={t("plan")} lead={t("planLead")} href="/client/plan" />
    <Dial done={n(done)} all={n(6)}
      title={t("setup")} lead={t("setupLead")} steps={steps}
      href="/client/setup" />
    <Poster title={t("orders")} lead={t("ordersLead")}
      href="/client/orders" />
    <Index title={t("all")} places={[
      { href: "/client/waiting", name: t("waiting"), value: n(waiting) },
      { href: "/client/questions", name: t("questions"), value: n(open) },
      { href: "/client/figures", name: t("figures") },
      { href: "/client/setup", name: t("setup"), value: `${n(done)}/${n(6)}` },
      { href: "/client/plan", name: t("plan") },
      { href: "/client/orders", name: t("orders") }]} />
  </div>;
}
